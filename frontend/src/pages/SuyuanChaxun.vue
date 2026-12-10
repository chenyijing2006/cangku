<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Search,
  Box,
  Document,
  CircleCheckFilled,
  CircleCloseFilled,
  WarningFilled,
  UploadFilled,
  Location,
  Timer,
  Lock,
  Refresh,
} from '@element-plus/icons-vue';
import { chaxunSuyuanShijianzhou } from '../api/suyuanApi.js';
import { heyanDanzhengWenjian } from '../api/danzhengApi.js';
import { huoquShangpinLiebiao } from '../api/shangpinApi.js';
import { syDuanHaxi, syGeshihuaShijian } from '../components/gongju/syGeshihua.js';
import { jueseXuanxiangLiebiao } from '../peizhi/jueseZidian.js';

const suyuanMa = ref('');
const jieguo = ref(null);
const jiazaiZhong = ref(false);
const heyanJieguo = ref(null);
const heyanZhong = ref(false);
const lishiMaLiebiao = ref([]);

// 统计
const tongji = computed(() => [
  {
    biaoqian: '流转记录',
    zhi: jieguo.value?.tongji?.zongJiluShu ?? 0,
    tubiao: Box,
    leixing: 'lan',
  },
  {
    biaoqian: '单证存证',
    zhi: jieguo.value?.tongji?.danzhengShu ?? 0,
    tubiao: Document,
    leixing: 'cheng',
  },
  {
    biaoqian: '有效签名',
    zhi: jieguo.value?.tongji?.yiQianmingShu ?? 0,
    tubiao: Lock,
    leixing: 'zi',
  },
  {
    biaoqian: '账本区块',
    zhi: jieguo.value?.lianZhuangtai?.zongQukuaiShu ?? 0,
    tubiao: Refresh,
    leixing: 'lv',
  },
]);

// 商品基本信息
const shangpin = computed(() => jieguo.value?.shangpinXinxi || null);

async function jiazaiLishiMa() {
  try {
    const jieguoShangpin = await huoquShangpinLiebiao();
    lishiMaLiebiao.value = (jieguoShangpin.shuju || []).slice(0, 5).map((xiang) => xiang.suyuanMa);
  } catch (err) {
    // 后端离线时静默处理，不影响页面展示
  }
}

async function chaxun(ma = suyuanMa.value) {
  if (!ma.trim()) {
    ElMessage.warning('请输入溯源码');
    return;
  }
  suyuanMa.value = ma;
  jiazaiZhong.value = true;
  heyanJieguo.value = null;
  try {
    jieguo.value = await chaxunSuyuanShijianzhou(ma);
    ElMessage.success('溯源信息查询完成');
  } catch (err) {
    ElMessage.error(`查询失败：${err.message}`);
    jieguo.value = null;
  } finally {
    jiazaiZhong.value = false;
  }
}

async function onHeyan(qingqiu) {
  heyanZhong.value = true;
  try {
    heyanJieguo.value = await heyanDanzhengWenjian(qingqiu.file, suyuanMa.value);
    ElMessage.success('单证验真完成');
  } catch (err) {
    ElMessage.error(`验真失败：${err.message}`);
  } finally {
    heyanZhong.value = false;
  }
}

function jueseYanse(juese) {
  const peizhi = jueseXuanxiangLiebiao.find((xiang) => xiang.juese === juese);
  if (juese === 'gongyingshang') return '#007aff';
  if (juese === 'wuliu') return '#f59e0b';
  if (juese === 'haiguan') return '#16a34a';
  return peizhi ? '#7c3aed' : '#6e6e73';
}

function jueseMingcheng(juese) {
  return jueseXuanxiangLiebiao.find((xiang) => xiang.juese === juese)?.mingcheng || juese;
}

function qianmingBiaoqian(xiang) {
  if (xiang.qianmingYouxiao === true) return { leixing: 'success', wenzi: '签名有效' };
  if (xiang.qianmingYouxiao === false) return { leixing: 'danger', wenzi: '签名异常' };
  return { leixing: 'info', wenzi: '历史无签名' };
}

jiazaiLishiMa();
</script>

<template>
  <div class="sy-yemian">
    <div class="sy-yemiantoubu sy-jianju-xia">
      <div>
        <h2 class="sy-yemianbiaoti">扫码溯源与验真</h2>
        <p class="sy-fubiaoti">输入溯源码聚合全链跨境流转时间轴，逐条验签并核对电子单证 SHA-256 指纹</p>
      </div>
    </div>

    <!-- 搜索区 -->
    <div class="sy-sousuo-hero sy-jianju-xia">
      <div class="sy-sousuo-beijing"></div>
      <div class="sy-sousuo-neirong">
        <div class="sy-sousuo-biaoti">
          <el-icon :size="19"><Search /></el-icon>
          <span>输入溯源码，追溯商品全生命周期</span>
        </div>
        <el-input
          v-model="suyuanMa"
          size="large"
          clearable
          placeholder="例如 FTP-2026-0001"
          class="sy-sousuo-input"
          @keyup.enter="chaxun()"
        >
          <template #prefix>
            <el-icon :size="16"><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" :loading="jiazaiZhong" @click="chaxun()">
              <el-icon class="el-icon--left"><Search /></el-icon>查询溯源
            </el-button>
          </template>
        </el-input>
        <div v-if="lishiMaLiebiao.length" class="sy-lishi-ma">
          <span class="sy-lishi-biaoqian">热门溯源码：</span>
          <button
            v-for="ma in lishiMaLiebiao"
            :key="ma"
            type="button"
            class="sy-lishi-xiang"
            @click="chaxun(ma)"
          >
            {{ ma }}
          </button>
        </div>
      </div>
    </div>

    <template v-if="jieguo">
      <!-- 链状态横幅 -->
      <div class="sy-lian-banner sy-jianju-xia" :class="jieguo.lianZhuangtai?.lianYouxiao ? 'is-zhengchang' : 'is-yichang'">
        <el-icon :size="18">
          <CircleCheckFilled v-if="jieguo.lianZhuangtai?.lianYouxiao" />
          <WarningFilled v-else />
        </el-icon>
        <span class="sy-lian-wenzi">
          数据来源：<strong>{{ jieguo.lianZhuangtai?.laiyuanMingcheng || '-' }}</strong>
          <span class="sy-lian-fenge">·</span>
          整链校验：{{ jieguo.lianZhuangtai?.lianYouxiao ? '通过' : '异常' }}
          <span class="sy-lian-fenge">·</span>
          共 {{ jieguo.lianZhuangtai?.zongQukuaiShu || 0 }} 个区块
        </span>
      </div>

      <!-- 统计卡片 -->
      <el-row :gutter="14" class="sy-jianju-xia">
        <el-col v-for="xiang in tongji" :key="xiang.biaoqian" :span="6">
          <div class="sy-tongji-kapian sy-kapian is-hover-shadow" :class="`sy-tongji-${xiang.leixing}`">
            <span class="sy-tongji-tubiao"><el-icon :size="19"><component :is="xiang.tubiao" /></el-icon></span>
            <div>
              <div class="sy-tongji-zhi sy-shuzidenkuan">{{ xiang.zhi }}</div>
              <div class="sy-tongji-biaoqian">{{ xiang.biaoqian }}</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="16" class="sy-jianju-xia">
        <!-- 商品信息 -->
        <el-col :span="9">
          <el-card class="sy-kapian sy-kapian-man">
            <template #header>
              <div class="sy-mokuaitoubu">
                <div class="sy-kapian-tou">
                  <span class="sy-tou-tubiao sy-tou-lan"><el-icon :size="16"><Box /></el-icon></span>
                  <span class="sy-mokuaibiaoti">商品档案</span>
                </div>
              </div>
            </template>
            <div v-if="shangpin" class="sy-shangpin-xinxi">
              <div class="sy-shangpin-ming">{{ shangpin.shangpinMingcheng }}</div>
              <div class="sy-shangpin-ma">{{ shangpin.suyuanMa }}</div>
              <div class="sy-xinxi-hang">
                <span class="sy-xinxi-biaoqian">商品编码</span>
                <span class="sy-xinxi-zhi">{{ shangpin.shangpinBianma || '-' }}</span>
              </div>
              <div class="sy-xinxi-hang">
                <span class="sy-xinxi-biaoqian">原产国</span>
                <span class="sy-xinxi-zhi">{{ shangpin.yuanchandi || '-' }}</span>
              </div>
              <div class="sy-xinxi-hang">
                <span class="sy-xinxi-biaoqian">规格</span>
                <span class="sy-xinxi-zhi">{{ shangpin.guige || '-' }}</span>
              </div>
              <div class="sy-xinxi-hang">
                <span class="sy-xinxi-biaoqian">批次号</span>
                <span class="sy-xinxi-zhi">{{ shangpin.piciHao || '-' }}</span>
              </div>
            </div>
            <el-empty v-else description="无链下档案" :image-size="60" />
          </el-card>
        </el-col>

        <!-- 单证验真 -->
        <el-col :span="15">
          <el-card class="sy-kapian sy-kapian-man">
            <template #header>
              <div class="sy-mokuaitoubu">
                <div class="sy-kapian-tou">
                  <span class="sy-tou-tubiao sy-tou-cheng"><el-icon :size="16"><Document /></el-icon></span>
                  <span class="sy-mokuaibiaoti">单证原件验真</span>
                </div>
                <el-tag size="small" type="warning" effect="plain">SHA-256 指纹比对</el-tag>
              </div>
            </template>
            <el-upload
              class="sy-shangchuan"
              drag
              :show-file-list="false"
              :http-request="onHeyan"
            >
              <el-icon class="el-icon--upload" :size="34"><UploadFilled /></el-icon>
              <div class="el-upload__text">上传待验真的单证原件，或 <em>点击选择文件</em></div>
              <template #tip>
                <div class="el-upload__tip">
                  系统重算文件 SHA-256 并与链上存证指纹比对，不保存待检文件
                  <span v-if="suyuanMa"> · 当前溯源码 {{ suyuanMa }}</span>
                </div>
              </template>
            </el-upload>
            <div v-if="heyanJieguo" class="sy-heyan-jieguo" :class="heyanJieguo.heyanTongguo ? 'is-tongguo' : 'is-butongguo'">
              <el-icon :size="18">
                <CircleCheckFilled v-if="heyanJieguo.heyanTongguo" />
                <CircleCloseFilled v-else />
              </el-icon>
              <div class="sy-heyan-wenzi">
                <div class="sy-heyan-biaoti">{{ heyanJieguo.xiaoxi }}</div>
                <div class="sy-heyan-fuzhu">
                  状态：{{ heyanJieguo.zhuangtai }} · 上传文件：{{ heyanJieguo.shangchuanWenjianming }}
                </div>
                <code class="sy-heyan-haxi">{{ syDuanHaxi(heyanJieguo.shangchuanHash, 16, 12) }}</code>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 时间轴 -->
      <el-card class="sy-kapian sy-kapian-man">
        <template #header>
          <div class="sy-mokuaitoubu">
            <div class="sy-kapian-tou">
              <span class="sy-tou-tubiao sy-tou-zi"><el-icon :size="16"><Timer /></el-icon></span>
              <span class="sy-mokuaibiaoti">全链跨境流转时间轴</span>
            </div>
            <el-tag size="small" type="info" effect="plain">{{ jieguo.shijianzhou?.length || 0 }} 条记录</el-tag>
          </div>
        </template>

        <el-timeline v-if="jieguo.shijianzhou?.length" class="sy-shijianzhou">
          <el-timeline-item
            v-for="xiang in jieguo.shijianzhou"
            :key="xiang.qukuaiSuoyin"
            :timestamp="syGeshihuaShijian(xiang.shijianchuo)"
            placement="top"
            :color="jueseYanse(xiang.caozuoJuese)"
            size="large"
          >
            <div class="sy-shijian-kapian">
              <div class="sy-shijian-tou">
                <div class="sy-shijian-ming">
                  <el-tag size="small" effect="dark" :color="jueseYanse(xiang.caozuoJuese)" style="border: none">
                    {{ jueseMingcheng(xiang.caozuoJuese) }}
                  </el-tag>
                  <span class="sy-huanjie-ming">{{ xiang.huanjieMingcheng }}</span>
                </div>
                <el-tag :type="qianmingBiaoqian(xiang).leixing" size="small" effect="light">
                  <el-icon class="el-icon--left" :size="11">
                    <CircleCheckFilled v-if="xiang.qianmingYouxiao === true" />
                    <CircleCloseFilled v-else-if="xiang.qianmingYouxiao === false" />
                    <Lock v-else />
                  </el-icon>
                  {{ qianmingBiaoqian(xiang).wenzi }}
                </el-tag>
              </div>

              <div class="sy-shijian-neirong">
                <div class="sy-xiang-hang">
                  <el-icon :size="13"><Location /></el-icon>
                  <span class="sy-xiang-biaoqian">操作地点：</span>
                  <span class="sy-xiang-zhi">{{ xiang.didian || '-' }}</span>
                </div>
                <div class="sy-xiang-hang">
                  <el-icon :size="13"><Box /></el-icon>
                  <span class="sy-xiang-biaoqian">区块信息：</span>
                  <span class="sy-xiang-zhi sy-dengkuan">#{{ xiang.qukuaiSuoyin }} · {{ syDuanHaxi(xiang.qukuaiHash, 10, 6) }}</span>
                </div>
                <div v-if="xiang.danzhengHash" class="sy-xiang-hang">
                  <el-icon :size="13"><Document /></el-icon>
                  <span class="sy-xiang-biaoqian">单证指纹：</span>
                  <span class="sy-xiang-zhi sy-dengkuan sy-haxi-lan">{{ syDuanHaxi(xiang.danzhengHash, 14, 10) }}</span>
                  <span class="sy-xiang-beizhu">{{ xiang.danzhengMingcheng }}</span>
                </div>
                <div v-if="xiang.beizhu" class="sy-xiang-hang">
                  <el-icon :size="13"><Timer /></el-icon>
                  <span class="sy-xiang-biaoqian">备注：</span>
                  <span class="sy-xiang-zhi">{{ xiang.beizhu }}</span>
                </div>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
        <el-empty v-else description="该溯源码暂无链上流转记录" />
      </el-card>
    </template>

    <!-- 初始空状态 -->
    <el-card v-else class="sy-kapian sy-chushihua">
      <el-empty description="输入溯源码开始查询全链流转记录" :image-size="110">
        <template #description>
          <div class="sy-kong-biaoti">输入溯源码开始查询</div>
          <div class="sy-kong-fuzhu">系统将聚合区块链账本，展示完整跨境流转时间轴与单证验真结果</div>
        </template>
      </el-empty>
    </el-card>
  </div>
</template>

<style scoped>
.sy-sousuo-hero {
  position: relative;
  overflow: hidden;
  padding: 22px 26px;
  border-radius: 16px;
  border: 1px solid rgba(0, 122, 255, 0.16);
  background: linear-gradient(120deg, rgba(0, 122, 255, 0.1), rgba(124, 58, 237, 0.06));
  box-shadow: var(--sy-kapian-yinying);
}

.sy-sousuo-beijing {
  position: absolute;
  top: -80px;
  right: -60px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0, 122, 255, 0.14), transparent 70%);
  pointer-events: none;
}

.sy-sousuo-neirong {
  position: relative;
}

.sy-sousuo-biaoti {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  font-weight: 650;
  color: var(--sy-zhuzi);
}

.sy-sousuo-biaoti .el-icon {
  color: var(--el-color-primary);
}

.sy-sousuo-input {
  max-width: 640px;
}

.sy-lishi-ma {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 13px;
}

.sy-lishi-biaoqian {
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-lishi-xiang {
  padding: 4px 10px;
  border: 1px solid rgba(0, 122, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.7);
  color: #0062cc;
  font-size: 10px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.16s var(--sy-tanxing-quxian);
}

.sy-lishi-xiang:hover {
  background: rgba(0, 122, 255, 0.12);
}

.sy-lishi-xiang:active {
  transform: scale(0.95);
}

.sy-lian-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 16px;
  border-radius: 11px;
  font-size: 11px;
}

.sy-lian-banner.is-zhengchang {
  color: #1a8f34;
  background: rgba(40, 205, 65, 0.1);
  border: 1px solid rgba(40, 205, 65, 0.2);
}

.sy-lian-banner.is-yichang {
  color: #d9362e;
  background: rgba(255, 59, 48, 0.09);
  border: 1px solid rgba(255, 59, 48, 0.2);
}

.sy-lian-fenge {
  margin: 0 7px;
  opacity: 0.5;
}

.sy-tongji-kapian {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 13px;
}

.sy-tongji-tubiao {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: #fff;
}

.sy-tongji-lan .sy-tongji-tubiao { background: linear-gradient(140deg, #4facfe, #007aff); }
.sy-tongji-zi .sy-tongji-tubiao { background: linear-gradient(140deg, #a78bfa, #7c3aed); }
.sy-tongji-lv .sy-tongji-tubiao { background: linear-gradient(140deg, #4ade80, #16a34a); }
.sy-tongji-hong .sy-tongji-tubiao { background: linear-gradient(140deg, #ff7a70, #e11d13); }
.sy-tongji-cheng .sy-tongji-tubiao { background: linear-gradient(140deg, #fbbf24, #f59e0b); }

.sy-tongji-zhi {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: var(--sy-zhuzi);
}

.sy-tongji-biaoqian {
  margin-top: 3px;
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-kapian-tou {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sy-tou-tubiao {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.sy-tou-lan { color: #007aff; background: rgba(0, 122, 255, 0.1); }
.sy-tou-zi { color: #7c3aed; background: rgba(124, 58, 237, 0.1); }
.sy-tou-cheng { color: #f59e0b; background: rgba(245, 158, 11, 0.12); }

.sy-shangpin-xinxi {
  padding: 4px 2px;
}

.sy-shangpin-ming {
  font-size: 17px;
  font-weight: 650;
  color: var(--sy-zhuzi);
}

.sy-shangpin-ma {
  display: inline-block;
  margin-top: 6px;
  margin-bottom: 14px;
  padding: 4px 10px;
  border-radius: 7px;
  font-family: ui-monospace, 'SF Mono', Menlo, monospace;
  font-size: 11px;
  color: #0062cc;
  background: rgba(0, 122, 255, 0.1);
}

.sy-xinxi-hang {
  display: flex;
  align-items: center;
  padding: 9px 0;
  border-bottom: 1px solid rgba(60, 60, 67, 0.07);
  font-size: 11px;
}

.sy-xinxi-hang:last-child {
  border-bottom: none;
}

.sy-xinxi-biaoqian {
  flex: 0 0 72px;
  color: var(--sy-cizi);
}

.sy-xinxi-zhi {
  flex: 1;
  font-weight: 550;
  color: var(--sy-zhuzi);
  word-break: break-all;
}

.sy-shangchuan :deep(.el-upload) {
  background: rgba(245, 158, 11, 0.035);
  border: 1px dashed rgba(245, 158, 11, 0.4);
  border-radius: 12px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.sy-shangchuan :deep(.el-upload:hover) {
  border-color: #f59e0b;
  background: rgba(245, 158, 11, 0.07);
}

.sy-shangchuan :deep(.el-upload__tip) {
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-heyan-jieguo {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 10px;
}

.sy-heyan-jieguo.is-tongguo {
  color: #1a8f34;
  background: rgba(40, 205, 65, 0.1);
  border: 1px solid rgba(40, 205, 65, 0.2);
}

.sy-heyan-jieguo.is-butongguo {
  color: #d9362e;
  background: rgba(255, 59, 48, 0.09);
  border: 1px solid rgba(255, 59, 48, 0.2);
}

.sy-heyan-wenzi {
  min-width: 0;
  flex: 1;
}

.sy-heyan-biaoti {
  font-size: 12px;
  font-weight: 650;
}

.sy-heyan-fuzhu {
  margin-top: 4px;
  font-size: 10px;
  opacity: 0.85;
}

.sy-heyan-haxi {
  display: block;
  margin-top: 6px;
  font-size: 9px;
  word-break: break-all;
  opacity: 0.8;
}

.sy-shijianzhou {
  padding: 8px 6px 0 0;
}

.sy-shijian-kapian {
  padding: 14px 16px;
  border-radius: 11px;
  border: 1px solid var(--sy-kapian-biankuang);
  background: rgba(255, 255, 255, 0.72);
  transition: transform 0.24s var(--sy-tanxing-quxian), box-shadow 0.24s ease;
}

.sy-shijian-kapian:hover {
  transform: translateY(-2px);
  box-shadow: var(--sy-kapian-xuanfu-yinying);
}

.sy-shijian-tou {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(60, 60, 67, 0.08);
}

.sy-shijian-ming {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sy-huanjie-ming {
  font-size: 13px;
  font-weight: 650;
  color: var(--sy-zhuzi);
}

.sy-shijian-neirong {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.sy-xiang-hang {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-xiang-biaoqian {
  color: rgba(110, 110, 115, 0.85);
}

.sy-xiang-zhi {
  color: var(--sy-zhuzi);
  font-weight: 500;
}

.sy-haxi-lan {
  color: #0062cc;
}

.sy-xiang-beizhu {
  margin-left: 6px;
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 9px;
  color: #b45309;
  background: rgba(245, 158, 11, 0.1);
}

.sy-chushihua {
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sy-kong-biaoti {
  font-size: 14px;
  font-weight: 600;
  color: var(--sy-zhuzi);
  margin-bottom: 5px;
}

.sy-kong-fuzhu {
  font-size: 11px;
  color: var(--sy-cizi);
}

@media (max-width: 1200px) {
  .sy-tongji-kapian { padding: 12px; gap: 9px; }
  .sy-tongji-tubiao { width: 34px; height: 34px; flex-basis: 34px; }
  .sy-tongji-zhi { font-size: 19px; }
}
</style>
