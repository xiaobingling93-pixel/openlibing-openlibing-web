// src/i18n.js
import { createI18n } from 'vue-i18n';
import en from '@/majun/src/i18n/en_US.json';
import zh from '@/majun/src/i18n/zh_CN.json';
import cve_en from './i18n/en/cve.js';
import cve_zh from './i18n/zh/cve.js';
import platform_en from './i18n/en/platform.js';
import platform_zh from './i18n/zh/platform.js';

// 定义翻译内容
const messages = {
    en: {
        greeting: 'Hello!',
        farewell: 'Goodbye!',
        ...en,
        ...cve_en,
        ...platform_en
    },
    zh: {
        greeting: '你好!',
        farewell: '再见!',
        ...zh,
        ...cve_zh,
        ...platform_zh
    }
};

// 创建 i18n 实例
const i18n = createI18n({
    locale: 'zh', // 设置默认语言
    messages, // 设置语言内容
    legacy: false
});

export default i18n;
