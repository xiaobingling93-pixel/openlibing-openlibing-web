FROM node:latest as Builder

RUN mkdir -p /app
WORKDIR /app
COPY . /app

# 安装依赖
RUN npm install --force

# 构建生产环境下的前端代码
RUN npm run build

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

COPY --from=Builder /app/dist /usr/share/nginx/www/

RUN sed -i "s|repo.openeuler.org|mirrors.nju.edu.cn/openeuler|g" /etc/yum.repos.d/openEuler.repo \
    && sed -i '/metalink/d' /etc/yum.repos.d/openEuler.repo \
    && sed -i '/metadata_expire/d' /etc/yum.repos.d/openEuler.repo \
    && yum update -y \
    && yum install -y findutils passwd shadow

# 设置编码
ENV LANG C.UTF-8
# 设置时区
ENV TZ=Asia/Shanghai

RUN umask 027

COPY nginx.conf /etc/nginx/nginx.conf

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

# 删除非必要的调试工具
RUN rm -rf /usr/bin/gdb* \
    && rm -rf /usr/share/gdb \
    && rm -rf /usr/share/gcc-10.3.1 \
    && rm -rf /usr/bin/lua \
    && rm -rf /usr/lib64/lua \
    && rm -rf /usr/share/lua \
    && rm -rf /usr/bin/perl \
    && rm -rf /tmp/* \
    && yum remove gdb-gdbserver passwd shadow java-1.8.0-openjdk -y \
    && yum clean all

RUN find / -path /sys -prune -o \( -iname "*tcpdump*" \
    -o -iname "*sniffer*" -o -iname "*wireshark*" \
    -o -iname "*Netcat*" -o -iname "*strace*" \
    -o -iname "*readelf*" -o -iname "*cpp*" \
    -o -iname "*dexdump*" \
    -o -iname "*gdb*" \
    -o -iname "*mirror*" \) \
    -exec rm -rf {} +

# 暴露 Nginx 端口
EXPOSE 7075
USER nginx
ENTRYPOINT ["/usr/share/nginx/sbin/nginx", "-g", "daemon off;"]
