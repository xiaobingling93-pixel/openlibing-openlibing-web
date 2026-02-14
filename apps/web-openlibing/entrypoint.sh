#!/bin/bash

ip_address=$(ip a | grep inet | grep -v inet6 | grep -v '127.0.0.1' | awk '{print $2}' | awk -F / '{print$1}')
echo "$ip_address"
chmod 700 /etc/nginx
sed -i "s/{{nginx_ip}}/${ip_address}/g" /etc/nginx/$NGINX_ENV.conf
bash /etc/nginx/monitor.sh
/usr/share/nginx/sbin/nginx -g 'daemon off;' -c /etc/nginx/$NGINX_ENV.conf
