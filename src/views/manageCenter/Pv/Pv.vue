<template>
    <div class="ops-view">

        <el-date-picker
            style="width: 380px; margin-bottom: 12px"
            v-model="allDate"
            type="daterange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
            @change="dateChange"
        >
        </el-date-picker>

        <div class="ops-banner">
            <ul>
                <li>
                    <div class="item-dsc">
                        <div class="center item-ct">
                            <span>总用户数</span>
                            <span style="margin: 0 8px">/</span>
                            <span style="margin-right: 8px">UV</span>
                            <span style="margin-right: 8px">(人次)</span>
                            <el-tooltip class="item" effect="dark" placement="top" v-clearTip>
                                <template v-slot:content>
                                    <div>
                                        UV(unique visitor):
                                        <br />
                                        <span>指所选时间周期内访问用户数</span>
                                    </div>
                                </template>
                                <img style="width: 19px" src="@/majun/src/assets/images/operation/问号.png" alt />
                            </el-tooltip>
                        </div>
                        <div class="number">{{ uvCount }}</div>
                        <div class="sequential">
                            <img
                                v-if="computedSequential(uvCount, lastCount) >= 0"
                                src="@/majun/src/assets/images/operation/上升.png"
                            />
                            <img v-else src="@/majun/src/assets/images/operation/下降.png" />
                            <div>
                                <span style="font-size: 14px; margin-right: 2px">环比</span>
                                <span
                                    :style="
                      computedSequential(uvCount, lastCount) < 0
                        ? { color: '#fa2223' }
                        : { color: '#7bd69d' }
                    "
                                >{{ computedSequential(uvCount, lastCount) }}%</span
                                >
                            </div>
                        </div>
                    </div>
                    <div class="item-icon">
                        <img src="@/majun/src/assets/images/operation/总用户数图标.png" />
                    </div>
                </li>
                <li>
                    <div class="item-dsc">
                        <div class="center item-ct">
                            <span>浏览量</span>
                            <span style="margin: 0 8px">/</span>
                            <span style="margin-right: 8px">PV</span>
                            <span style="margin-right: 8px">(人次)</span>
                            <el-tooltip class="item" effect="dark" placement="top" v-clearTip>
                                <template v-slot:content>
                                    <div>
                                        PV(page view):
                                        <br />
                                        <span>指所选时间周期内用户访问网站每个页面的累计次数</span>
                                    </div>
                                </template>
                                <img style="width: 19px" src="@/majun/src/assets/images/operation/问号.png" alt />
                            </el-tooltip>
                        </div>
                        <div class="number">{{ pvCount }}</div>
                        <div class="sequential center">
                            <img
                                v-if="computedSequential(pvCount, pvPreCount) >= 0"
                                src="@/majun/src/assets/images/operation/上升.png"
                            />
                            <img v-else src="@/majun/src/assets/images/operation/下降.png" />

                            <div>
                                <span style="font-size: 14px; margin-right: 2px">环比</span>
                                <span
                                    :style="
                      computedSequential(pvCount, pvPreCount) < 0
                        ? { color: '#fa2223' }
                        : { color: '#7bd69d' }
                    "
                                >{{ computedSequential(pvCount, pvPreCount) }}%</span
                                >
                            </div>
                        </div>
                    </div>
                    <div class="item-icon">
                        <img src="@/majun/src/assets/images/operation/浏览量图标.png" />
                    </div>
                </li>
                <li>
                    <div class="item-dsc">
                        <div class="center item-ct">
                            <span>日活跃用户</span>
                            <span style="margin: 0 8px">(人次)</span>
                            <el-tooltip class="item" effect="dark" placement="top">
                                <template v-slot:content>
                                    <div>
                                        日活跃用户:
                                        <br />
                                        <span>指所选时间周期内平均访问的登录用户</span>
                                    </div>
                                </template>
                                <img style="width: 19px" src="@/majun/src/assets/images/operation/问号.png" alt />
                            </el-tooltip>
                        </div>
                        <div class="number">{{ activeUserCount }}</div>
                        <div style="height: 24px"></div>
                    </div>
                    <div class="item-icon">
                        <img src="@/majun/src/assets/images/operation/day-active.png" />
                    </div>
                </li>
                <li>
                    <div class="item-dsc">
                        <div class="center item-ct">
                            <span>新增用户</span>
                            <span style="margin: 0 8px">(人次)</span>
                            <el-tooltip class="item" effect="dark" placement="top">
                                <template v-slot:content>
                                    <div>
                                        新增用户:
                                        <br />
                                        <span>指所选时间周期内访问的登录用户</span>
                                    </div>
                                </template>
                                <img style="width: 19px" src="@/majun/src/assets/images/operation/问号.png" alt />
                            </el-tooltip>
                        </div>
                        <div class="number">
                            {{ uvCount - retainCount < 0 ? 0 : uvCount - retainCount }} </div>
                                <div style="height: 24px"></div>
                        </div>
                        <div class="item-icon">
                            <img src="@/majun/src/assets/images/operation/新增用户图标.png" />
                        </div>
                </li>
                <li>
                    <div class="item-dsc">
                        <div class="center item-ct">
                            <span>留存用户</span>
                            <span style="margin: 0 8px">(人次)</span>
                            <el-tooltip class="item" effect="dark" content="Top Center 提示文字" placement="top">
                                <template v-slot:content>
                                    <div>
                                        留存用户:
                                        <br />
                                        <span>指上个周期有访问，且当前周期再次访问的登录用户</span>
                                    </div>
                                </template>
                                <img style="width: 19px" src="@/majun/src/assets/images/operation/问号.png" alt />
                            </el-tooltip>
                        </div>
                        <div class="number">{{ retainCount }}</div>
                        <div style="height: 24px"></div>
                    </div>
                    <div class="item-icon">
                        <img src="@/majun/src/assets/images/operation/留存用户图标.png" />
                    </div>
                </li>
            </ul>
        </div>
        <div class="ops-main">
            <div style="margin-bottom: 20px">
                <div class="title">
                    <span>
                        <span>· 用户访问趋势</span>
                    </span>
                </div>
                <div>
                    <div class="full-scanning" style="height: 300px"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { getPv, getUv } from '@/api/api';
import dayjs from 'dayjs';
import * as echarts from 'echarts'

const uvCount = ref(0);
const pvCount = ref(0);
const activeUserCount = ref(0);
const retainCount = ref(0);

const now = dayjs();

const startDate = now.startOf('month').format('YYYY-MM-DD');
const endDate = now.endOf('month').format('YYYY-MM-DD');
const allDate = ref([startDate, endDate]);
const preAllDate = computed(() => {
    const startDateD = dayjs(startDate);
    const endDateD = dayjs(endDate);
    const duration = endDateD.diff(startDateD);

    const previousEndDate = startDateD.subtract(1, 'day');
    const previousStartDate = previousEndDate.subtract(duration, 'milliseconds');

    return [previousStartDate.format('YYYY-MM-DD'), previousEndDate.format('YYYY-MM-DD')];
});
const pvPreCount = ref(0);
const lastCount = ref(0);

function dateChange(e) {
    allDate.value = e;

    init();
}

function computedSequential (numberO, numberT) {
    let result = 0
    if (numberT !== 0) {
        result = (numberO - numberT) / numberT
    }
    return (result * 100).toFixed(2)
}

let pvY = [];
let uvY = [];
let xData = [];

async function init() {
    await initPv();
    await initUv();

    initEcharts();
}

function initEcharts() {
    const e = echarts.init(document.querySelector('.full-scanning'));
    e.setOption({
        color: ['#FF0087', '#872bbc'],
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross',
                label: {
                    backgroundColor: '#6a7985'
                }
            }
        },
        legend: {
            data: ['PV', 'UV']
        },
        toolbox: {
            feature: {
                saveAsImage: {}
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: [
            {
                type: 'category',
                boundaryGap: false,
                data: xData
            }
        ],
        yAxis: [
            {
                type: 'value'
            }
        ],
        series: [
            {
                name: 'PV',
                type: 'line',
                stack: 'Total',
                smooth: true,
                lineStyle: {
                    width: 0
                },
                showSymbol: false,
                areaStyle: {
                    opacity: 0.8,
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {
                            offset: 0,
                            color: 'rgb(128, 255, 165)'
                        },
                        {
                            offset: 1,
                            color: 'rgb(1, 191, 236)'
                        }
                    ])
                },
                emphasis: {
                    focus: 'series'
                },
                data: pvY
            },
            {
                name: 'UV',
                type: 'line',
                stack: 'Total',
                smooth: true,
                lineStyle: {
                    width: 0
                },
                showSymbol: false,
                areaStyle: {
                    opacity: 0.8,
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {
                            offset: 0,
                            color: 'rgb(72,194,208)'
                        },
                        {
                            offset: 1,
                            color: 'rgb(56,104,177)'
                        }
                    ])
                },
                emphasis: {
                    focus: 'series'
                },
                data: uvY
            },
        ]
    });
}

async function initPv() {
    const res = await getPv({
        params: {
            startDate: allDate.value[0],
            endDate: allDate.value[1],
            compareStartDate: preAllDate.value[0],
            compareEndDate: preAllDate.value[1]
        }
    })

    pvCount.value = res?.data?.pvCurrentCount;
    pvPreCount.value = res?.data?.pvBeCompareCount;

    xData = res.data.pvCurrentData.map(i => i.operationDate);
    pvY = res.data.pvCurrentData.map(i => i.total);

}

async function initUv() {
    const res = await getUv({
        params: {
            startDate: allDate.value[0],
            endDate: allDate.value[1],
            compareStartDate: preAllDate.value[0],
            compareEndDate: preAllDate.value[1]
        }
    })

    uvCount.value = res?.data?.uvCurrentCount;
    lastCount.value = res?.data?.uvBeCompareCount;
    retainCount.value = res?.data?.uvRetained;

    const uvCurrentDataCP = [...res.data.uvCurrentData].filter(i => !(dayjs(i.operationDate).day() === 0 || dayjs(i.operationDate).day() === 6));
    const num = uvCurrentDataCP.reduce((pre, current) => pre + current.total, 0);
    const activeCount = Math.ceil(num / uvCurrentDataCP.length);

    activeUserCount.value = isNaN(activeCount) ? 0 : activeCount;

    uvY = res.data.uvCurrentData.map(i => i.total);

    let targetLength = pvY.length;

    if (uvY.length < targetLength) {
        uvY = uvY.concat(new Array(targetLength - uvY.length).fill(0));
    }
}

onMounted(async () => {
    init();
});

</script>
<style lang="less" scoped>
.ops-view {
    width: 100%;
    position: relative;

    .ops-header {
        width: 100%;
        padding: 0 0 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        z-index: 99;

        .el-form {
            display: flex;
            align-items: center;

            .el-form-item {
                margin-left: 20px;
                margin-bottom: 0;

                .time-select {
                    /deep/ .el-popper {
                        min-width: 350px !important;

                        ul {
                            display: grid;
                            grid-template-columns: repeat(3, 33%);
                        }
                    }
                }
            }
        }
    }

    .ops-banner {
        width: 100%;
        margin-bottom: 20px;

        ul {
            width: 100%;
            display: flex;
            list-style: none;

            li {
                background: #fff;
                flex: 1;
                display: flex;
                box-shadow: 0 0 2px #ccc;
                padding: 20px;
                box-sizing: border-box;
                border-radius: 12px;

                .item-dsc {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;

                    .sequential {
                        cursor: pointer;
                        display: flex;
                        justify-content: flex-start;
                        align-items: center;

                        img {
                            width: 20px;
                            height: 20px;
                            margin-right: 8px;
                        }

                        >div {
                            font-size: 14px;
                            font-weight: bold;
                            color: #000000;
                            line-height: 24px;
                        }
                    }

                    .item-ct {
                        font-size: 16px;
                        font-weight: bold;
                        color: #666666;
                        line-height: 24px;
                        justify-content: flex-start;
                    }

                    .number {
                        font-size: 36px;
                        font-family: Lato;
                        font-weight: 600;
                        color: #22244e;
                        line-height: 60px;
                        margin-bottom: 15px;
                    }
                }

                .item-icon {
                    width: 87px;
                    text-align: right;

                    img {
                        width: 65px;
                        height: 65px;
                    }
                }
            }

            li:not(li:last-child) {
                margin-right: 20px;
            }
        }

        img {
            width: 100%;
        }
    }

    .ops-main {
        >div {
            padding: 20px 0;
            background: #fff;
            border-radius: 12px;

            >div:not(div.title) {
                padding: 20px;
                box-sizing: border-box;
            }

            .title {
                margin-bottom: 10px;
                position: relative;
                display: flex;
                justify-content: space-between;
                align-items: center;

                span {
                    padding: 6px 10px 6px 0;
                    border-radius: 0 20px 20px 0;
                    background: #4971ff;

                    span {
                        background: #2300ce;
                        padding: 8px 15px;
                        border-radius: 0 20px 20px 0;
                        color: #fff;
                        font-weight: 600;
                        font-size: 15px;
                    }
                }

                >div.btn {
                    width: 60px;
                    height: 36px;
                    border-radius: 4px;
                    background: #4971ff;
                    margin-right: 20px;
                    color: #fff;
                    text-align: center;
                    line-height: 36px;
                    cursor: pointer;
                }

                .radio-minx();
            }

            .sub-title {
                margin-bottom: 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;

                >span {
                    font-size: 18px;
                    font-weight: bold;
                    line-height: 24px;
                }

                .el-button {
                    border-radius: 4px;
                    background: #333662;
                    border-color: #333662;
                }
            }

            .rule-chart {
                margin-bottom: 20px;
                border: 1px solid #ebebeb;
                border-radius: 12px;
                padding: 20px 0;
            }
        }

        .echart {
            margin-top: 20px;

            .echart-item {
                padding: 20px 20px 0;
                box-sizing: border-box;

                .tc-pie {
                    display: flex;
                    justify-content: space-between;

                    >div {
                        width: 49%;
                        padding: 16px;
                        box-sizing: border-box;
                        border: 1px solid #ebebeb;
                        border-radius: 12px;
                        .minx();
                        .radio-minx();

                        .code-bar-header {
                            flex: 1;
                            display: flex;
                            justify-content: space-between;

                            >div {
                                text-align: center;
                            }
                        }
                    }
                }

                .code-line {
                    margin-top: 18px;
                    padding: 16px;
                    box-sizing: border-box;
                    border: 1px solid #ebebeb;
                    border-radius: 12px;
                    .minx();
                }

                .minx() {
                    >div:first-child {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        height: 37px;

                        .ititle {
                            font-size: 16px;
                            font-weight: bold;
                            line-height: 24px;
                            color: #000000;
                        }

                        .btn {
                            display: inline-block;
                            width: 60px;
                            height: 36px;
                            line-height: 36px;
                            text-align: center;
                            border-radius: 4px;
                            background: #4971ff;
                            color: #fff;
                            cursor: pointer;
                        }

                        .dis-btn {
                            width: 60px;
                            height: 36px;
                            border-radius: 4px;
                            margin-right: 20px;
                            color: #fff;
                            text-align: center;
                            line-height: 36px;
                            cursor: not-allowed;
                            background: rgba(122, 149, 247, 0.5);
                        }
                    }
                }
            }
        }

        .radio-minx() {
            .title-btn {
                margin-right: 20px;

                .el-radio-group {
                    /deep/ .el-radio-button__orig-radio:checked+.el-radio-button__inner {
                        background-color: #333662;
                        border-color: #333662;
                    }

                    /deep/ .el-radio-button:first-child .el-radio-button__inner {
                        border-radius: 8px 0 0 8px;
                    }

                    /deep/ .el-radio-button:last-child .el-radio-button__inner {
                        border-radius: 0 8px 8px 0;
                    }
                }
            }
        }

        .table-cell {
            font-size: 14px;

            margin-left: 10px;

            .el-icon-bottom {
                color: #f06077;
                font-weight: 700;
            }

            .el-icon-top {
                color: #41cf79;
                font-weight: 700;
            }
        }
    }

    .center {
        display: flex;
        align-items: center;
    }

    .checkConcurrency-item {
        height: auto;
        border: 1px solid #ebebeb;
        border-radius: 12px;

        .top-title {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .ititle {
                font-size: 16px;
                font-weight: bold;
                color: #000000;
            }
        }

        .code-timeLine {
            width: 100%;
            height: 500px;
        }

        .btn {
            padding: 10px 15px;
            font-size: 14px;
        }
    }
}
</style>
