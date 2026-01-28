<template>
  <el-form
    :model="versionInfo"
    label-width="12px"
    :rules="rules"
    label-position="left"
    ref="openeulerVersion"
    class="openeulerVersion"
  >
    <el-form-item label="" prop="version" class="imageType">
      <el-select
        v-model="versionInfo.version"
        :placeholder="$t('platformRelease.versionNum')"
        :multiple="!isUpdate"
        style="min-width: 200px"
        @change="confirm"
      >
        <el-option
          v-for="(item, index) in versions"
          :key="index"
          :label="item.reName"
          :value="item.reName"
        >
        </el-option>
      </el-select>
    </el-form-item>
    <span v-if="type === 'multiArch'">_</span>
    <el-form-item label=" " prop="multiArchType" v-if="type === 'multiArch'">
      <el-select
        v-model="versionInfo.multiArchType"
        clearable
        :placeholder="$t('platformRelease.multipleArchitectureTypes')"
        @change="confirm"
      >
        <el-option
          v-for="item in multiArchTypes"
          :key="item"
          :label="item"
          :value="item"
        >
        </el-option>
      </el-select>
    </el-form-item>
    <span>_</span>
    <el-form-item label=" " prop="imageType" class="imageType">
      <el-input
        v-model="versionInfo.imageType"
        :placeholder="$t('platformRelease.example') + '：update20221013'"
        @blur="confirm"
      ></el-input>
    </el-form-item>
    <el-form-item label="" v-if="versionInfo.version === 'openEuler-22.03-LTS'">
      <el-select
        v-model="versionInfo.arch"
        clearable
        :placeholder="$t('platformRelease.mirrorType')"
        @change="confirm"
        style="width: 320px"
      >
        <el-option
          v-for="item in archs"
          :key="item"
          :label="item"
          :value="item"
        >
        </el-option>
      </el-select>
    </el-form-item>
  </el-form>
</template>

<script>
import { getReviewfields } from '@/api/PlatformRelease/api';
import { OPENEULER_BASE_URL } from '@/assets/js/config.json';
import dayjs from 'dayjs';

export default {
  props: {
    formInfo: {
      type: Object,
      default: () => {
        return {};
      },
    },
    isUpdate: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      default: '',
    },
    prop: {
      type: String,
      default: 'versionNum',
    },
  },
  data() {
    return {
      rules: {
        version: [
          {
            required: true,
            message: this.$t('platformRelease.required'),
            trigger: 'change',
          },
        ],
        imageType: [
          {
            required: true,
            message: this.$t('platformRelease.required'),
            trigger: 'blur',
          },
        ],
      },
      versions: [],
      versionInfo: {
        imageType: '',
        multiArchType: '',
        arch: '',
      },
      archs: [
        'Epol:Multi-Version:OpenStack:Train',
        'Epol:Multi-Version:OpenStack:Wallaby',
        'Epol:Multi-Version:obs-server:2.10.11',
      ],
      multiArchTypes: ['loongarch', 'riscv'],
      versionNum: '',
    };
  },
  components: {},
  computed: {},
  watch: {
    formInfo: {
      deep: true,
      handler: function (newVal) {
        this.getValue(newVal);
      },
    },
  },
  mounted() {
    this.getOpeneulerVersions();
    this.getValue();
  },
  methods: {
    getValue(data) {
      this.versionInfo.imageType =
        this.versionInfo.imageType || `update${dayjs().format('YYYYMMDD')}`;
      if (data && data && data[this.prop]) {
        const val = data[this.prop];
        if (val !== this.versionNum) {
          const arr = val.split(',');
          let version = [];
          let imageType = '';
          let multiArchType = '';
          let arch = '';
          if (arr && arr.length) {
            arr.map((item) => {
              version.push(item.split('_')[0]);
              if (this.type === 'multiArch') {
                multiArchType = item.split('_')[1];
                imageType = item.split('_')[2];
              } else {
                imageType = item.split('_')[1];
                arch = item.split('_')[2] || '';
              }
            });
          }
          this.versionInfo = {
            version: this.isUpdate ? version.join(',') : version,
            multiArchType,
            imageType,
            arch,
          };
          this.versionNum = val;
        }
      }
    },
    getOpeneulerVersions() {
      const data = {
        name: '',
        size: '',
        date: '',
        parentDir: OPENEULER_BASE_URL,
      };
      if (this.type === 'multiArch') {
        data.isMultiVersion = '1';
      }
      getReviewfields(
        {
          data,
        },
        {
          restfulParams: { projectId: 'openeuler' },
        },
      )
        .then((res) => {
          if (res.code === 200 && res.result.length) {
            const errorLog = res.result[0].errorLog || '';
            if (res.result.length === 1 && errorLog) {
              this.$message.error(errorLog);
              this.versions = [];
              return;
            }
            res.result.forEach((item) => {
              if (item.name.endsWith('/')) {
                item.reName = item.name.slice(0, item.name.length - 1);
              } else {
                item.reName = item.name;
              }
            });
            this.versions = res.result;
          } else {
            this.versions = [];
          }
        })
        .catch(() => {
          this.versions = [];
        });
    },
    confirm() {
      this.$refs['openeulerVersion'].validate((valid) => {
        if (valid) {
          let res = '';
          const { version, multiArchType, imageType, arch } = this.versionInfo;
          let str = `${imageType}${arch ? '_' + arch : ''}`;
          if (this.type === 'multiArch') {
            str = `${multiArchType}_${str}`;
          }
          if (this.isUpdate) {
            res = `${version}_${str}`;
          } else {
            const arr = version.map((item) => `${item}_${str}`);
            res = arr.join(',');
          }
          this.$emit('getOpeneulerVersion', res);
        } else {
          return false;
        }
      });
    },
  },
};
</script>
<style lang="less" scoped>
.openeulerVersion {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  .el-form-item {
    margin-right: 12px;
  }
}
</style>
<style lang="less">
.openeulerVersion {
  .el-select {
    .el-select__wrapper {
      width: 250px;
    }
  }
  .el-form-item.imageType{
    .el-form-item__label::before {
      content: '' !important;
    }
  }
}
</style>
