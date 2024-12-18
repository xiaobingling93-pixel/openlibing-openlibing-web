#获取nginx基础镜像
FROM swr.cn-north-4.myhuaweicloud.com/opensourceway/openeuler/nginx:1.24.0-22.03-lts-sp1 as NginxBuilder

#获取openeuler基础镜像
FROM openeuler/openeuler:22.03-lts-sp3

ENV NGINX_CONFIG_FILE /etc/nginx/nginx.conf
ENV NGINX_CONFIG_PATH /etc/nginx/
ENV NGINX_PID /var/run/nginx.pid
ENV NGINX_USER nginx
ENV NGINX_GROUP nginx
ENV NGINX_BIN /usr/share/nginx/sbin/
ENV NGINX_HOME /usr/share/nginx/
ENV NGINX_EXE_FILE /usr/share/nginx/sbin/nginx
ENV DST_PATH /etc/nginx/cert

COPY --from=NginxBuilder /usr/share/nginx /usr/share/nginx
COPY --from=NginxBuilder /usr/share/nginx/sbin/nginx /usr/share/nginx/sbin/nginx
COPY --from=NginxBuilder /etc/nginx/modules /etc/nginx/modules
COPY --from=NginxBuilder /etc/nginx/geoip  /etc/nginx/geoip
COPY --from=NginxBuilder /etc/nginx/mime.types  /etc/nginx/mime.types

COPY --from=Builder ./dist /usr/share/nginx/www/

RUN  yum install -y findutils passwd shadow

# 设置编码
ENV LANG C.UTF-8
# 设置时区
ENV TZ=Asia/Shanghai

# 容器安全整改
RUN sed -i "/^umask/d" /etc/bashrc \
    && echo "umask 0077" >> /etc/bashrc \
    && echo "umask 0077" >> /root/.bashrc \
    && echo "set +o history" >> /etc/bashrc \
    && echo "set +o history" >> /root/.bashrc \
    && source /etc/bashrc \
    && source /root/.bashrc

COPY ./nginx.conf ./monitor.sh ./entrypoint.sh /etc/nginx/

## 安全配置设置
RUN sed -i "s|HISTSIZE=1000|HISTSIZE=0|" /etc/profile \
    && sed -i "s|PASS_MAX_DAYS[ \t]*99999|PASS_MAX_DAYS 90|" /etc/login.defs \
    && sed -i "s|^PASS_MIN_DAYS[ \t]*.*|PASS_MIN_DAYS 7|" /etc/login.defs \
    && sed -i "s|^PASS_WARN_AGE[ \t]*.*|PASS_WARN_AGE 7|" /etc/login.defs \
    && echo "ALWAYS_SET_PATH=yes" >> /etc/login.defs \
    && echo "retry = 3" >> /etc/security/pwquality.conf \
    && echo "enforce_for_root" >> /etc/security/pwquality.conf \
    && sed -i '/^password/a password required pam_pwhistory.so use_authtok remember=5 enforce_for_root' /etc/pam.d/system-auth \
    && sed -i '/^password/a password required pam_pwhistory.so use_authtok remember=5 enforce_for_root' /etc/pam.d/password-auth \
    && echo "net.ipv4.conf.all.accept_redirects=0" >> /etc/sysctl.conf \
    && sed -i "/^kernel.sysrq/d" /etc/sysctl.conf \
    && echo "kernel.sysrq=1" >> /etc/sysctl.conf \
    && sed -i "/^kernel.dmesg_restrict/d" /etc/sysctl.conf \
    && echo "kernel.dmesg_restrict=1" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.all.accept_redirects/d" /etc/sysctl.conf \
    && sed -i "/^net.ipv6.conf.all.accept_redirects/d" /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.all.secure_redirects/d" /etc/sysctl.conf \
    && sed -i "/^net.ipv6.conf.all.secure_redirects/d" /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.default.secure_redirects/d" /etc/sysctl.conf \
    && echo "net.ipv4.conf.all.accept_redirects=0" >> /etc/sysctl.conf \
    && echo "net.ipv6.conf.all.accept_redirects=0" | tee -a /etc/sysctl.conf \
    && echo "net.ipv4.conf.all.secure_redirects=0" >> /etc/sysctl.conf  \
    && echo "net.ipv6.conf.all.secure_redirects=0" >> /etc/sysctl.conf \
    && echo "net.ipv4.conf.default.secure_redirects=0" >> /etc/sysctl.conf \
    && echo "net.ipv4.ip_forward=0" | tee -a /etc/sysctl.conf  \
    && echo "net.ipv6.conf.all.forwarding=0" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.all.send_redirects/d" /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.default.send_redirects/d" /etc/sysctl.conf \
    && echo "net.ipv4.conf.all.send_redirects=0" >> /etc/sysctl.conf \
    && echo "net.ipv4.conf.default.send_redirects=0" | tee -a /etc/sysctl.conf \
    && sed -i "/^net.ipv4.icmp_ignore_bogus_error_reponses/d" /etc/sysctl.conf \
    && echo "net.ipv4.icmp_ignore_bogus_error_reponses=1" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.all.accept_source_route/d" /etc/sysctl.conf \
    && echo "net.ipv4.conf.all.accept_source_route=0" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.default.accept_source_route=0/d" /etc/sysctl.conf \
    && echo "net.ipv4.conf.default.accept_source_route=0" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.all.rp_filter=0/d" /etc/sysctl.conf \
    && echo "net.ipv4.conf.all.rp_filter=1" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.conf.default.rp_filter=0/d" /etc/sysctl.conf \
    && echo "net.ipv4.conf.default.rp_filter=1" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv6.conf.all.accept_source_route/d" /etc/sysctl.conf \
    && echo "net.ipv6.conf.all.accept_source_route=0" >> /etc/sysctl.conf \
    && sed -i "/net.ipv6.conf.default.accept_source_route/d" /etc/sysctl.conf \
    && echo "net.ipv6.conf.default.all.accept_source_route=0" >> /etc/sysctl.conf \
    && sed -i "/^net.ipv4.tcp_syncookies/d" /etc/sysctl.conf \
    && echo "net.ipv4.tcp_syncookies=1" >> /etc/sysctl.conf \
    && sed -i "/net.ipv6.conf.default.accept_source_route/d" /etc/sysctl.conf \
    && echo "net.ipv6.conf.default.all.accept_source_route=0" >> /etc/sysctl.conf \
    && echo "auth required pam_wheel.so use_uid" >> /etc/pam.d/su \
    && sed -i '/^auth/a auth required pam_wheel.so use_uid' /etc/pam.d/su \
    && sed -i "s|unlock_time=60|unlock_time=300|g" /etc/pam.d/system-auth \
    && echo '* soft nofile 2000' |  tee -a /etc/security/limits.conf \
    && echo '* hard nofile 30000' |  tee -a /etc/security/limits.conf \
    && sed -i "s|TMOUT=1800|TMOUT=300|g" /etc/profile \
    && sed -i '/^.*core.*$/d' /etc/security/limits.conf && echo '* hard core 0' | tee -a /etc/security/limits.conf

# 容器安全整改
RUN touch /var/run/nginx.pid \
    && groupadd -g 1000 nginx \
    && useradd -u 1000 -g nginx -s /sbin/nologin nginx \
    && chown -R nginx:nginx /usr/share/nginx \
    && find /usr/share/nginx -type d -print0 | xargs -0 chmod 500 \
    && chmod 500 /usr/share/nginx/sbin/nginx \
    && mkdir -p /var/log/nginx \
    && chown -R nginx:nginx /var/log/nginx \
    && chmod 640 /var/log/nginx \
    && mkdir -p /var/lib/nginx/tmp/client_body \
    && chown -R nginx:nginx /var/lib/nginx/tmp/client_body \
    && mkdir -p /var/lib/nginx/tmp/fastcgi \
    && chown -R nginx:nginx /var/lib/nginx/tmp/fastcgi \
    && mkdir -p /var/lib/nginx/tmp/proxy \
    && chown -R nginx:nginx /var/lib/nginx/tmp/proxy \
    && mkdir -p /var/lib/nginx/tmp/scgi \
    && chown -R nginx:nginx /var/lib/nginx/tmp/scgi \
    && mkdir -p /var/lib/nginx/tmp/uwsgi \
    && chown -R nginx:nginx /var/lib/nginx/tmp/uwsgi \
    && chmod -R 500 /var/lib/nginx/ \
    && chmod -R 700 /var/lib/nginx/tmp/proxy \
    && chown -R nginx:nginx /var/lib/nginx/ \
    && chown -R nginx:nginx /var/run/nginx.pid \
    && chmod 640 /var/run/nginx.pid \
    && chown -R nginx:nginx /etc/nginx \
    && chmod 500 /etc/nginx \
    && chmod 500 /etc/nginx/geoip/ \
    && chmod 440 /etc/nginx/geoip/* \
    && chmod 500 /etc/nginx/modules \
    && chmod 440 /etc/nginx/modules/* \
    && chmod 440 /etc/nginx/nginx.conf \
    && chmod 440 /etc/nginx/mime.types \
    && chmod 700 /var/lib/nginx/tmp/client_body \
    && chmod 640 /usr/share/nginx/logs/nginx.pid \
    && echo "umask 0027" >> /etc/bashrc \
    && echo "set +o history" >> /etc/bashrc \
    && sed -i "s|HISTSIZE=1000|HISTSIZE=0|" /etc/profile \
    && sed -i "s|PASS_MAX_DAYS[ \t]*99999|PASS_MAX_DAYS 30|" /etc/login.defs \
    && echo "ALWAYS_SET_PATH=yes" >> /etc/login.defs \
    && passwd -l $NGINX_USER \
    && yum clean all \
    && usermod -s /sbin/nologin sync \
    && usermod -s /sbin/nologin shutdown \
    && usermod -s /sbin/nologin halt \
    && usermod -s /sbin/nologin $NGINX_USER \
    && echo "export TMOUT=1800 readonly TMOUT" >> /etc/profile \
    && rm -rf $NGINX_HOME/html

# 删除容器镜像自带的JDK
RUN find / -path /sys -prune -o \( -iname "*jdk*" -o -iname "*JDK*" \) -exec rm -rf {} +

#删除非必要的安装包
RUN rm -rf /usr/bin/gdb* \
    && rm -rf /usr/share/gdb \
    && rm -rf /usr/share/gcc-10.3.1 \
    && rm -rf /usr/bin/lua \
    && rm -rf /usr/lib64/lua \
    && rm -rf /usr/bin/perl \
    && rm -rf /usr/share/lua \
    && rm -rf /tmp/* \
    && rm -rf /usr/bin/ar \
    && rm -rf /usr/bin/gcc \
    && rm -rf /usr/bin/ld \
    && rm -rf /usr/bin/objdump \
    && rm -rf /usr/lib/gcc \
    && rm -rf /usr/libexec/gcc \
    && rm -rf /usr/share/doc/binutils \
    && rm -rf /usr/share/doc/gcc \
    && rm -rf /usr/share/licenses/binutils \
    && rm -rf /usr/share/licenses/gcc \
    && rm -rf /usr/share/licenses/glibc \
    && rm -rf /usr/share/locale/ar \
    && rm -rf /var/lib/alternatives/ld \
    && yum remove gdb-gdbserver java-1.8.0-openjdk openldap-servers openldap-clients -y \
    && yum clean all


# 删除非必要安装包
RUN find / -path /sys -prune -o \( -iname "*tcpdump*" \
    -o -iname "*sniffer*" -o -iname "*wireshark*" \
    -o -iname "*Netcat*" -o -iname "*strace*" \
    -o -iname "*readelf*" -o -iname "*cpp*" \
    -o -iname "*dexdump*" \
    -o -iname "*gdb*" \
    -o -iname "*mirror*" \
    -o -iname "ja" \
    -o -iname "*perl*" \
    -o -iname "openldap" \
    -o -iname "trace.py" \
    -o -iname "tracemalloc.py" \
    -o -iname "timeit.py" \
    -o -iname "bdb.py" \
    -o -iname "*pdb.py" \) \
    -exec rm -rf {} +

RUN rm -f /usr/share/man/man1/rview.1.gz /usr/share/man/man1/ex.1.gz /usr/share/man/man1/view.1.gz

# 脚本文件权限设置
RUN find /var/log -type f -exec chmod 440 {} + \
    && find / -perm /277 -type f \( -name "*.crt" -o -name "*.pem" -o -name "*.key" -o -name "*.sh" -o -name "*.py" -o -name "*.bash" \
            -o -name "*.zsh" -o -name "*.rb" -o -name "*.pl" -o -name "*.ksh" -o -name "*.csh" -o -name "*.js" -o -name "*.lua" -o -name "*.php" \) \
            -exec chmod 444 {} + -exec ls -l {} + \
    && chmod 600 /var/lib/unbound/root.key \
    && chmod 600 /etc/crontab \
    && chmod 600 /var/log \
    && chmod 600 /usr/lib/rpm/rpm.log

RUN chmod 500 /etc/nginx/monitor.sh \
    && chmod 500 /etc/nginx/entrypoint.sh \
    && chown nginx:nginx /etc/nginx/monitor.sh \
    && chown nginx:nginx /etc/nginx/entrypoint.sh

# 暴露 Nginx 端口
EXPOSE 8075
USER nginx
ENTRYPOINT ["/etc/nginx/entrypoint.sh"]
