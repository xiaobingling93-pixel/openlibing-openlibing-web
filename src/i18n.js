// src/i18n.js
import { createI18n } from 'vue-i18n';
import en from '@/majun/src/i18n/en_US.json';
import zh from '@/majun/src/i18n/zh_CN.json';

// 定义翻译内容
const messages = {
    en: {
        greeting: 'Hello!',
        farewell: 'Goodbye!',
        ...en
    },
    zh: {
        greeting: '你好!',
        farewell: '再见!',
        ...zh
    }
};

// 创建 i18n 实例
const i18n = createI18n({
    locale: 'zh', // 设置默认语言
    messages, // 设置语言内容
});

export default i18n;