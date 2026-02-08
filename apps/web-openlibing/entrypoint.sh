#!/bin/bash
bash /etc/nginx/monitor.sh
/usr/share/nginx/sbin/nginx -g 'daemon off;' -c /etc/nginx/$NGINX_ENV.conf
