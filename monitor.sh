#!/bin/bash
# this script is for website monitoring,
# when website is up, delete all cert file.

HOST=$1
DST_PATH=$2

delete_file() {
    if [ -d $DST_PATH ]; then
        echo "found $DST_PATH" > /dev/stdout
        rm -rf $DST_PATH/*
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
        chmod 400 $DST_PATH
        find /home/nginx -type f -exec chmod 400 {} +
        chmod 640 /var/spool/mail/nginx
    else
        echo "$DST_PATH not found" > /dev/stdout
    fi
}

while true;
do
    sleep 20
    RET=$(curl -sL -w "%{http_code}\n" -o /dev/null $HOST)
    if [ $RET == "200" ]; then
        echo "website is up!!!" > /dev/stdout
        delete_file
        if [ $? -eq 0 ]; then
            echo "successful delete file, exit" > /dev/stdout
            break
        else
            echo "failed to delete file" > /dev/stdout
        fi
    else
        echo "waiting for website up, http_status: $RET" > /dev/stdout
    fi
done &

# 处理权限修改的循环
while true; do
    sleep 30
    # /var/tmp 权限修改
    if [ "$(ls -A /var/tmp)" ]; then
        for file in /var/tmp/*; do
            if [ -f "$file" ] && [ $(stat -c "%a" "$file") -gt 400 ]; then
                chmod 400 "$file"
            fi
        done

        for file in /var/tmp/*.log; do
            if [ -f "$file" ] && [ $(stat -c "%a" "$file") -gt 400 ]; then
                chmod 600 "$file"
            fi
        done

        for dir in /var/tmp/*; do
            if [ -d "$dir" ] && [ $(stat -c "%a" "$dir") -gt 400 ]; then
                chmod 700 "$dir"
            fi
        done
    fi

    # /tmp 权限修改
    if [ "$(ls -A /tmp)" ]; then
        for file in /tmp/*; do
            if [ -f "$file" ] && [ $(stat -c "%a" "$file") -gt 400 ] && [ $(stat -c "%a" "$file") -ne 400 ]; then
                chmod 400 "$file"
            fi
        done

        for dir in /tmp/*; do
            if [ -d "$dir" ] && [ $(stat -c "%a" "$dir") -gt 700 ] && [ $(stat -c "%a" "$dir") -ne 700 ]; then
                chmod 700 "$dir"
            fi
        done
    fi

    # /home/nginx 权限修改
    if [ "$(ls -A /home/nginx)" ]; then
        for file in /home/nginx/*; do
            if [ -f "$file" ] && [ $(stat -c "%a" "$file") -gt 400 ] && [ $(stat -c "%a" "$file") -ne 400 ]; then
                chmod 400 "$file"
            fi
        done

        for dir in /home/nginx/*; do
            if [ -d "$dir" ] && [ $(stat -c "%a" "$dir") -gt 700 ] && [ $(stat -c "%a" "$dir") -ne 700 ]; then
                chmod 700 "$dir"
            fi
        done
    fi
done &

# 清理临时文件的循环
while true; do
    sleep 600
    # 删除 /var/tmp 和 /tmp 中的文件
    if [ "$(ls -A /var/tmp)" ]; then
        rm -rf /var/tmp/*
    fi

    if [ "$(ls -A /tmp)" ]; then
        rm -rf /tmp/*
    fi
done &

