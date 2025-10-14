#!/bin/bash

/usr/share/nginx/sbin/nginx -g 'daemon off;' -c /etc/nginx/$NGINX_ENV.conf
