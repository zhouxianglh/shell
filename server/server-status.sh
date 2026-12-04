#!/usr/bin/env bash
# server-status.sh —— 采集服务器 / Nginx / Xray 运行状态，输出 JSON
#
# 用法：
#   server-status.sh            写实时快照到 /var/www/html/server-status.json
#   server-status.sh --record   把当前状态作为历史点追加到 server-status-history.json
#
# 由 systemd timer 驱动：
#   server-status.timer          每 30 秒 → 实时快照
#   server-status-history.timer  每 2 小时 → 历史点（保留 84 点 = 7 天）
#
# 安全边界：只输出非敏感状态（服务是否运行 / 端口监听 / CPU / 内存 / 磁盘 /
# 运行时长 / 重启时间 / 请求计数），绝不输出 UUID、密钥、配置文件内容。
set -u

WEBROOT=/var/www/html
LIVE="$WEBROOT/server-status.json"
HIST="$WEBROOT/server-status-history.json"
KEEP=84                 # 7 天 × 12 点/天
NGINX_HOST="www.zhouxianglh.bond"   # stub_status 采集时的 Host 头
NGINX_PORT=8444                     # 源站 HTTPS 端口

now_iso() { date -u +%Y-%m-%dT%H:%M:%SZ; }

# CPU 使用率：两次采样 /proc/stat（字段 2..9 = user..steal）
cpu_percent() {
  local a b ta ia tb ib dt di
  a=$(awk '/^cpu /{idle=$5+$6; t=0; for(i=2;i<=9;i++) t+=$i; print t, idle}' /proc/stat)
  ta=${a% *}; ia=${a#* }
  sleep 0.2
  b=$(awk '/^cpu /{idle=$5+$6; t=0; for(i=2;i<=9;i++) t+=$i; print t, idle}' /proc/stat)
  tb=${b% *}; ib=${b#* }
  dt=$((tb-ta)); di=$((ib-ia))
  if [ "$dt" -le 0 ]; then printf "0.0"; return; fi
  awk -v dt="$dt" -v di="$di" 'BEGIN{printf "%.1f", (dt-di)/dt*100}'
}

# 服务运行时长（秒）
svc_uptime() {
  local pid
  pid=$(systemctl show -p MainPID --value "$1" 2>/dev/null | tr -d '[:space:]')
  if [ -n "${pid:-}" ] && [ "$pid" != "0" ]; then
    ps -o etimes= -p "$pid" 2>/dev/null | tr -d '[:space:]'
  else
    printf "0"
  fi
}

# 端口是否监听（返回 true/false）
port_open() { ss -tlnH "sport = :$1" 2>/dev/null | grep -q LISTEN && printf "true" || printf "false"; }

collect() {
  local ts host up boot_epoch boot_iso cpu mem_total mem_avail mem_used mem_pct
  local d_total d_used d_pct
  local n_state n_up n_uptime n_ver n_active n_acc n_handled n_reqs sn
  local x_state x_up x_uptime x_r x_h

  ts=$(now_iso)
  host=$(hostname)
  up=$(awk '{printf "%.0f", $1}' /proc/uptime)
  boot_epoch=$(awk '/^btime/{print $2}' /proc/stat | head -1)
  boot_iso=$(date -u -d "@${boot_epoch:-0}" +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || true)
  cpu=$(cpu_percent)

  # 内存（kB）
  mem_total=$(awk '/MemTotal:/{print $2}' /proc/meminfo)
  mem_avail=$(awk '/MemAvailable:/{print $2}' /proc/meminfo)
  mem_used=$((mem_total-mem_avail))
  mem_pct=$(awk -v u="$mem_used" -v t="$mem_total" 'BEGIN{if(t>0) printf "%.1f", u/t*100; else printf "0.0"}')

  # 磁盘根分区（kB）
  read -r d_total d_used d_pct < <(df -Pk / | awk 'NR==2{gsub("%","",$5); print $2, $3, $5}')
  d_pct=${d_pct:-0}

  # Nginx
  n_state=$(systemctl is-active nginx 2>/dev/null || printf unknown)
  if [ "$n_state" = "active" ]; then n_up=true; else n_up=false; fi
  n_uptime=$(svc_uptime nginx)
  n_ver=$(nginx -v 2>&1 | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1 || true)

  # Nginx stub_status（仅本机可达；未配置时为 null）
  sn=$(curl -sk --max-time 3 -H "Host: $NGINX_HOST" "https://127.0.0.1:$NGINX_PORT/nginx_status" 2>/dev/null || true)
  if printf '%s' "$sn" | grep -q 'Active connections'; then
    n_active=$(printf '%s' "$sn" | awk '/Active connections/{print $3}')
    read -r n_acc n_handled n_reqs < <(printf '%s' "$sn" | awk 'NR==3{print $1, $2, $3}')
  else
    n_active=""; n_acc=""; n_handled=""; n_reqs=""
  fi

  # Xray
  x_state=$(systemctl is-active xray 2>/dev/null || printf unknown)
  if [ "$x_state" = "active" ]; then x_up=true; else x_up=false; fi
  x_uptime=$(svc_uptime xray)
  x_r=$(port_open 8843); x_h=$(port_open 10000)

  jq -n \
    --arg ts "$ts" --arg host "$host" --argjson up "$up" \
    --arg bootIso "$boot_iso" --argjson cpu "$cpu" \
    --argjson memTotal "$mem_total" --argjson memUsed "$mem_used" --argjson memPct "$mem_pct" \
    --argjson dTotal "$d_total" --argjson dUsed "$d_used" --argjson dPct "$d_pct" \
    --argjson nUp "$n_up" --arg nState "$n_state" --argjson nUptime "$n_uptime" --arg nVer "$n_ver" \
    --arg nActive "$n_active" --arg nAcc "$n_acc" --arg nHandled "$n_handled" --arg nReqs "$n_reqs" \
    --argjson xUp "$x_up" --arg xState "$x_state" --argjson xUptime "$x_uptime" \
    --argjson xR "$x_r" --argjson xH "$x_h" \
    '{updatedAt:$ts,
      server:{hostname:$host, uptimeSeconds:$up, cpuPercent:$cpu,
              bootTime:(if $bootIso=="" then null else $bootIso end),
              mem:{totalKb:$memTotal, usedKb:$memUsed, percent:$memPct},
              disk:{totalKb:$dTotal, usedKb:$dUsed, percent:$dPct}},
      nginx:{running:$nUp, state:$nState, uptimeSeconds:$nUptime,
             version:(if $nVer=="" then null else $nVer end),
             activeConnections:(if $nActive=="" then null else ($nActive|tonumber) end),
             accepts:(if $nAcc=="" then null else ($nAcc|tonumber) end),
             handled:(if $nHandled=="" then null else ($nHandled|tonumber) end),
             requests:(if $nReqs=="" then null else ($nReqs|tonumber) end)},
      xray:{running:$xUp, state:$xState, uptimeSeconds:$xUptime,
            inbounds:{reality:$xR, xhttp:$xH}}}'
}

record_point() {
  local full="$1" point
  point=$(printf '%s' "$full" | jq -c '{t:.updatedAt, cpu:.server.cpuPercent, mem:.server.mem.percent, disk:.server.disk.percent, xray:.xray.running, nginx:.nginx.running}')
  if [ -f "$HIST" ]; then
    jq -c --argjson p "$point" ". + [\$p] | .[-$KEEP:]" "$HIST" > "$HIST.tmp" && mv "$HIST.tmp" "$HIST"
  else
    printf '[%s]\n' "$point" > "$HIST"
  fi
}

full=$(collect)
case "${1:-}" in
  --record) record_point "$full" ;;
  *) printf '%s\n' "$full" > "$LIVE" ;;
esac
