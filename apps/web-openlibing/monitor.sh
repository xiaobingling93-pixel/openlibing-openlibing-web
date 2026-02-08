#!/bin/bash
# this script is for website monitoring,
# when website is up, delete all cert file.

delete_file() {
    if [ -d $DST_PATH ]; then
        echo "found /etc/nginx/cert" > /dev/stdout
        rm -rf /etc/nginx/cert/*
        rm -f /usr/share/nginx/www/ci-demo.war
        find /usr/share/nginx -type d -exec chmod 500 {} +
        find /usr/share/nginx -type f -exec chmod 400 {} +
        find /etc/nginx -type d -exec chmod 500 {} +
        find /etc/nginx -type f -exec chmod 400 {} +
        find /var/lib/nginx -type d -exec chmod 500 {} +
        find /var/lib/nginx -type f -exec chmod 400 {} +
        chmod 640 /var/log/nginx
        chmod 640 /var/run/nginx.pid
        chmod 640 /usr/share/nginx/logs/nginx.pid
        chmod 400 $DST_PATH
        chmod 700 /var/lib/nginx/tmp/client_body
        chmod 700 /var/lib/nginx/tmp/proxy
        find / -perm /277 -type f \( -name "*.crt" -o -name "*.pem" -o -name "*.key" -o -name "*.sh" -o -name "*.py" -o -name "*.bash" \
            -o -name "*.zsh" -o -name "*.rb" -o -name "*.pl" -o -name "*.ksh" -o -name "*.csh" -o -name "*.js" -o -name "*.lua" -o -name "*.php" \) \
            -exec chmod 550 {} + -exec ls -l {} +
        find /home/nginx -type f -exec chmod 400 {} +
        chmod 640 /var/spool/mail/nginx
    else
        echo "$DST_PATH not found" > /dev/stdout
    fi
}

while true;
do
    echo "start delete file--------------------------------------------------"
    sleep 120
    echo "start delete file1--------------------------------------------------"
    delete_file
    if [ $? -eq 0 ]; then
        echo "successful delete file, exit" > /dev/stdout
        break
    else
        echo "failed to delete file" > /dev/stdout
    fi
done &
