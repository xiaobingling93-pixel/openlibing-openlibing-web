<script setup lang="ts">
import { ref } from 'vue';
import { getUserEmail } from '@/api/api';

const email = ref('');

async function getEmail() {
    const res = await getUserEmail();

    email.value = res?.data;
}

getEmail();
</script>

<template>
    <div class="email-bind">
        <h3 style="padding-bottom: 12px">电子邮件</h3>
        <table class="email-c">
            <tbody>
            <tr>
                <td>{{ email }}</td>
            </tr>
            </tbody>
        </table>
    </div>
</template>

<style lang="scss" scoped>
.email-bind {
    padding: 32px;

    .email-c {
        border-collapse: collapse;
        border-radius: 4px;

        td {
            padding: 12px 20px;
            border: 1px solid #ddd;
        }
    }
}
</style>