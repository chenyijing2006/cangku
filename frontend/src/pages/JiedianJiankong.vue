<script setup>
import { computed, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Monitor,
  CircleCheckFilled,
  CircleCloseFilled,
  Box,
  Connection,
  DataLine,
  CopyDocument,
  Refresh,
  WarningFilled,
  Timer,
} from '@element-plus/icons-vue';
import {
  huoquJiedianZhuangtai,
  huoquQukuaiLiebiao,
  chufaJiedianTongbu,
} from '../api/jiedianApi.js';
import { syDuanHaxi, syGeshihuaShijian } from '../components/gongju/syGeshihua.js';
import {
  syQuanwangShuaxinXinhao,
  syQuanwangShuaxinZhong,
} from '../components/gongju/syShuaxinTongzhi.js';
import { huanjieMingchengZidian } from '../peizhi/jueseZidian.js';

const jiedianLiebiao = ref([]);
const quanwangYizhi = ref(false);
const qukuaiLiebiao = ref([]);
const jiazaiZhong = ref(false);
const tongbuZhong = ref('');

const zaixianShu = computed(() => jiedianLiebiao.value.filter((xiang) => xiang.zaixian).length);
const zongQukuaiShu = computed(() => {
  const shuZu = jiedianLiebiao.value
    .filter((xiang) => xiang.zaixian && typeof xiang.blockCount === 'number')
    .map((xiang) => xiang.blockCount);
  return shuZu.length ? Math.max(...shuZu) : qukuaiLiebiao.value.length;
});
const zongPeerShu = computed(() =>
  jiedianLiebiao.value.reduce((zong, xiang) => zong + (Number(xiang.peerCount) || 0), 0)
);

const tongjiKapian = computed(() => [
  {
    biaoqian: '在线节点',
    zhi: `${zaixianShu.value} / 3`,
    fuzhu: '自贸港联盟链节点',
    tubiao: Monitor,
    leixing: 'lan',
  },
  {
    biaoqian: '账本高度',
    zhi: zongQukuaiShu.value,
    fuzhu: '当前最高区块数',
    tubiao: Box,
    leixing: 'zi',
  },
  {
    biaoqian: '全网一致性',
    zhi: quanwangYizhi.value ? '一致' : '异常',
    fuzhu: quanwangYizhi.value ? '所有节点哈希匹配' : '存在不一致节点',
    tubiao: quanwangYizhi.value ? CircleCheckFilled : CircleCloseFilled,
    leixing: quanwangYizhi.value ? 'lv' : 'hong',
  },
  {
    biaoqian: '节点连接',
    zhi: zongPeerShu.value,
    fuzhu: 'P2P 邻居连接总数',
    tubiao: Connection,
    leixing: 'cheng',
  },
]);

async function jiazaiShuju() {
  jiazaiZhong.value = true;
  syQuanwangShuaxinZhong.value = true;
  try {
    const [zhuangtai, qukuai] = await Promise.all([
      huoquJiedianZhuangtai(),
      huoquQukuaiLiebiao(),
    ]);
    jiedianLiebiao.value = zhuangtai.jiedianLiebiao || [];
    quanwangYizhi.value = Boolean(zhuangtai.quanwangYizhi);
    qukuaiLiebiao.value = [...(qukuai.qukuaiLiebiao || [])].reverse();
  } catch (err) {
    ElMessage.error(`加载节点数据失败：${err.message}`);
  } finally {
    jiazaiZhong.value = false;
    syQuanwangShuaxinZhong.value = false;
  }
}

async function tongbu(juese, mingcheng) {
  try {
    await ElMessageBox.confirm(
      `将触发【${mingcheng}】向邻居节点发起同步恢复，确认继续？`,
      '触发节点同步',
      { type: 'warning', confirmButtonText: '确认同步', cancelButtonText: '取消' }
    );
  } catch {
    return;
  }
  tongbuZhong.value = juese;
  try {
    const jieguo = await chufaJiedianTongbu(juese);
    ElMessage.success(jieguo.xiaoxi || '已触发节点同步');
    setTimeout(jiazaiShuju, 600);
  } catch (err) {
    ElMessage.error(`同步失败：${err.message}`);
  } finally {
    tongbuZhong.value = '';
  }
}

async function fuzhiNeirong(neirong) {
  try {
    await navigator.clipboard.writeText(neirong);
    ElMessage.success('已复制到剪贴板');
  } catch (err) {
    ElMessage.warning('复制失败，请手动选择文本');
  }
}

function jiexiShuju(data) {
  if (typeof data === 'string') return { wenben: data, shifuWenben: true };
  if (!data || typeof data !== 'object') return { wenben: '-', shifuWenben: true };
  const hang = [
    data.suyuanMa && `溯源码：${data.suyuanMa}`,
    data.shangpinMingcheng && `商品：${data.shangpinMingcheng}`,
    data.huanjie && `环节：${huanjieMingchengZidian[data.huanjie] || data.huanjie}`,
    data.caozuoJuese && `角色：${data.caozuoJuese}`,
    data.didian && `地点：${data.didian}`,
  ].filter(Boolean);
  return { wenben: hang.join('　·　') || '-', shifuWenben: false };
}

watch(syQuanwangShuaxinXinhao, jiazaiShuju);
jiazaiShuju();
</script>

<template>
  <div class="sy-yemian">
    <!-- 页面头 -->
    <div class="sy-yemiantoubu sy-jianju-xia">
      <div>
        <h2 class="sy-yemianbiaoti">联盟链节点监控</h2>
        <p class="sy-fubiaoti">实时巡检三个自贸港记账节点，核验全网账本哈希一致性与篡改定位</p>
      </div>
      <el-button :loading="jiazaiZhong" @click="jiazaiShuju">
        <el-icon class="el-icon--left"><Refresh /></el-icon>
        刷新巡检
      </el-button>
    </div>

    <!-- 全网状态横幅 -->
    <div class="sy-zhuangtai-banner" :class="quanwangYizhi ? 'is-zhengchang' : 'is-yichang'">
      <el-icon :size="20">
        <CircleCheckFilled v-if="quanwangYizhi" />
        <WarningFilled v-else />
      </el-icon>
      <div class="sy-banner-wenzi">
        <div class="sy-banner-biaoti">
          {{ quanwangYizhi ? '全网账本健康 · 三节点数据一致' : '全网账本异常 · 请检查节点状态' }}
        </div>
        <div class="sy-banner-fuzhu">
          {{ quanwangYizhi
            ? '三个节点均在线，最新区块哈希一致，整链校验通过'
            : '存在离线节点或账本哈希不一致，可通过节点卡片触发同步恢复' }}
        </div>
      </div>
      <span class="sy-banner-biaoqian">{{ quanwangYizhi ? 'HEALTHY' : 'ATTENTION' }}</span>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="sy-jianju-xia">
      <el-col v-for="kapian in tongjiKapian" :key="kapian.biaoqian" :span="6">
        <div class="sy-tongji-kapian sy-kapian is-hover-shadow" :class="`sy-tongji-${kapian.leixing}`">
          <div class="sy-tongji-tubiao">
            <el-icon :size="22"><component :is="kapian.tubiao" /></el-icon>
          </div>
          <div class="sy-tongji-neirong">
            <div class="sy-tongji-biaoqian">{{ kapian.biaoqian }}</div>
            <div class="sy-tongji-zhi sy-shuzidenkuan">{{ kapian.zhi }}</div>
            <div class="sy-tongji-fuzhu">{{ kapian.fuzhu }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 节点卡片 -->
    <div class="sy-qubiaoti sy-jianju-shang">
      <span class="sy-mokuaibiaoti">节点运行状态</span>
      <span class="sy-qubiaoti-xian"></span>
      <span class="sy-qubiaoti-shuoming">NODE STATUS</span>
    </div>

    <el-row :gutter="16" class="sy-jianju-xia">
      <el-col v-for="jiedian in jiedianLiebiao" :key="jiedian.juese" :span="8">
        <div
          class="sy-jiedian-kapian sy-kapian is-hover-shadow"
          :class="jiedian.zaixian && jiedian.valid ? 'is-jiankang' : 'is-yichang'"
        >
          <div class="sy-jiedian-tou">
            <div class="sy-jiedian-tubiao">
              <el-icon :size="19"><DataLine /></el-icon>
            </div>
            <div class="sy-jiedian-mingcheng">
              <div class="sy-jiedian-ming">{{ jiedian.mingcheng }}</div>
              <div class="sy-jiedian-juese">{{ jiedian.juese }}</div>
            </div>
            <span
              class="sy-jiedian-dian"
              :class="jiedian.zaixian && jiedian.valid ? 'sy-maichong-lu' : 'sy-maichong-hong'"
            ></span>
          </div>

          <div class="sy-jiedian-zhibiao">
            <div class="sy-zhibiao-xiang">
              <span class="sy-zhibiao-biaoqian">在线状态</span>
              <span class="sy-zhibiao-zhi" :class="jiedian.zaixian ? 'is-lv' : 'is-hong'">
                {{ jiedian.zaixian ? '在线' : '离线' }}
              </span>
            </div>
            <div class="sy-zhibiao-xiang">
              <span class="sy-zhibiao-biaoqian">区块高度</span>
              <span class="sy-zhibiao-zhi sy-shuzidenkuan">{{ jiedian.blockCount ?? '-' }}</span>
            </div>
            <div class="sy-zhibiao-xiang">
              <span class="sy-zhibiao-biaoqian">邻居节点</span>
              <span class="sy-zhibiao-zhi sy-shuzidenkuan">{{ jiedian.peerCount ?? '-' }}</span>
            </div>
            <div class="sy-zhibiao-xiang">
              <span class="sy-zhibiao-biaoqian">整链校验</span>
              <span class="sy-zhibiao-zhi" :class="jiedian.valid ? 'is-lv' : 'is-hong'">
                {{ jiedian.valid ? '通过' : '异常' }}
              </span>
            </div>
          </div>

          <div class="sy-jiedian-haxi">
            <span class="sy-zhibiao-biaoqian">最新区块哈希</span>
            <span class="sy-dengkuan sy-haxi-wenben" :title="jiedian.latestHash">
              {{ syDuanHaxi(jiedian.latestHash, 14, 10) }}
            </span>
          </div>

          <div v-if="!jiedian.valid && jiedian.jiaoyanYuanyin" class="sy-jiedian-cuowu">
            <el-icon :size="13"><WarningFilled /></el-icon>
            <span>{{ jiedian.jiaoyanYuanyin }}（异常位置 #{{ jiedian.invalidIndex }}）</span>
          </div>

          <el-button
            class="sy-jiedian-anniu"
            size="small"
            :loading="tongbuZhong === jiedian.juese"
            :disabled="!jiedian.zaixian"
            @click="tongbu(jiedian.juese, jiedian.mingcheng)"
          >
            <el-icon class="el-icon--left"><Refresh /></el-icon>
            触发同步恢复
          </el-button>
        </div>
      </el-col>
    </el-row>

    <!-- 账本表格 -->
    <el-card class="sy-kapian sy-biaoge-man">
      <template #header>
        <div class="sy-mokuaitoubu">
          <div class="sy-biaoge-tou">
            <el-icon :size="17" class="sy-biaoge-tubiao"><Box /></el-icon>
            <span class="sy-mokuaibiaoti">区块链账本</span>
            <el-tag size="small" type="info" effect="plain">{{ qukuaiLiebiao.length }} 块</el-tag>
          </div>
          <span class="sy-fubiaoti">点击行展开查看区块完整信息</span>
        </div>
      </template>

      <el-table
        :data="qukuaiLiebiao"
        height="420"
        class="sy-biaoge-man"
        empty-text="暂无区块数据，请先启动区块链节点"
        row-key="hash"
        :row-class-name="() => 'sy-table-row'"
      >
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="sy-kuai-xiangqing">
              <div class="sy-xiangqing-hang">
                <span class="sy-xiangqing-biaoqian">区块哈希</span>
                <code class="sy-dengkuan">{{ row.hash }}</code>
                <el-button link type="primary" size="small" @click="fuzhiNeirong(row.hash)">
                  <el-icon><CopyDocument /></el-icon> 复制
                </el-button>
              </div>
              <div class="sy-xiangqing-hang">
                <span class="sy-xiangqing-biaoqian">前块哈希</span>
                <code class="sy-dengkuan sy-xiangqing-haxi">{{ row.previousHash }}</code>
              </div>
              <div class="sy-xiangqing-hang">
                <span class="sy-xiangqing-biaoqian">随机值</span>
                <span class="sy-dengkuan">{{ row.nonce }}</span>
              </div>
              <div class="sy-xiangqing-hang">
                <span class="sy-xiangqing-biaoqian">区块数据</span>
                <code class="sy-dengkuan sy-xiangqing-shuju">{{ JSON.stringify(row.data, null, 2) }}</code>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="index" label="高度" width="76" align="center">
          <template #default="{ row }">
            <span class="sy-kuai-haoma">#{{ row.index }}</span>
          </template>
        </el-table-column>
        <el-table-column label="区块哈希" min-width="190">
          <template #default="{ row }">
            <span class="sy-dengkuan sy-haxi-wenben">{{ syDuanHaxi(row.hash, 12, 8) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="数据摘要" min-width="240">
          <template #default="{ row }">
            <span class="sy-zhaiyao">{{ jiexiShuju(row.data).wenben }}</span>
          </template>
        </el-table-column>
        <el-table-column label="出块时间" width="170">
          <template #default="{ row }">
            <span class="sy-shijian">
              <el-icon :size="12"><Timer /></el-icon>
              {{ syGeshihuaShijian(row.timestamp) }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.sy-zhuangtai-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 18px;
  border-radius: 13px;
  border: 1px solid transparent;
  margin-bottom: 16px;
  animation: syDanru 0.35s var(--sy-tanxing-quxian);
}

.sy-zhuangtai-banner.is-zhengchang {
  color: #1a8f34;
  background: linear-gradient(100deg, rgba(40, 205, 65, 0.13), rgba(40, 205, 65, 0.04));
  border-color: rgba(40, 205, 65, 0.22);
}

.sy-zhuangtai-banner.is-yichang {
  color: #d9362e;
  background: linear-gradient(100deg, rgba(255, 59, 48, 0.12), rgba(255, 59, 48, 0.03));
  border-color: rgba(255, 59, 48, 0.2);
}

.sy-banner-wenzi {
  flex: 1;
}

.sy-banner-biaoti {
  font-size: 14px;
  font-weight: 650;
}

.sy-banner-fuzhu {
  margin-top: 3px;
  font-size: 11px;
  opacity: 0.82;
}

.sy-banner-biaoqian {
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: rgba(255, 255, 255, 0.6);
}

.sy-tongji-kapian {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  min-height: 100px;
  border-radius: 14px;
}

.sy-tongji-tubiao {
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #fff;
}

.sy-tongji-lan .sy-tongji-tubiao { background: linear-gradient(140deg, #4facfe, #007aff); box-shadow: 0 5px 14px rgba(0, 122, 255, 0.3); }
.sy-tongji-zi .sy-tongji-tubiao { background: linear-gradient(140deg, #a78bfa, #7c3aed); box-shadow: 0 5px 14px rgba(124, 58, 237, 0.28); }
.sy-tongji-lv .sy-tongji-tubiao { background: linear-gradient(140deg, #4ade80, #16a34a); box-shadow: 0 5px 14px rgba(22, 163, 74, 0.28); }
.sy-tongji-hong .sy-tongji-tubiao { background: linear-gradient(140deg, #ff7a70, #e11d13); box-shadow: 0 5px 14px rgba(225, 29, 19, 0.28); }
.sy-tongji-cheng .sy-tongji-tubiao { background: linear-gradient(140deg, #fbbf24, #f59e0b); box-shadow: 0 5px 14px rgba(245, 158, 11, 0.28); }

.sy-tongji-neirong {
  min-width: 0;
  flex: 1;
}

.sy-tongji-biaoqian {
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-tongji-zhi {
  margin-top: 3px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--sy-zhuzi);
}

.sy-tongji-fuzhu {
  margin-top: 4px;
  font-size: 10px;
  color: rgba(110, 110, 115, 0.75);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sy-qubiaoti {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sy-qubiaoti-xian {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, rgba(60, 60, 67, 0.12), transparent);
}

.sy-qubiaoti-shuoming {
  font-size: 9px;
  letter-spacing: 0.12em;
  color: rgba(110, 110, 115, 0.6);
}

.sy-jiedian-kapian {
  padding: 16px;
  border-radius: 14px;
  border-top: 3px solid transparent;
}

.sy-jiedian-kapian.is-jiankang {
  border-top-color: #28cd41;
}

.sy-jiedian-kapian.is-yichang {
  border-top-color: #ff3b30;
}

.sy-jiedian-tou {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sy-jiedian-tubiao {
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: var(--el-color-primary);
  background: rgba(0, 122, 255, 0.1);
}

.sy-jiedian-mingcheng {
  flex: 1;
  min-width: 0;
}

.sy-jiedian-ming {
  font-size: 13px;
  font-weight: 650;
}

.sy-jiedian-juese {
  margin-top: 2px;
  font-size: 9px;
  color: var(--sy-cizi);
  letter-spacing: 0.04em;
}

.sy-jiedian-dian {
  width: 10px;
  height: 10px;
  flex: 0 0 10px;
  border-radius: 50%;
  background: #ff3b30;
}

.sy-jiedian-zhibiao {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 12px;
  padding: 14px 0;
  margin-top: 12px;
  border-top: 1px solid rgba(60, 60, 67, 0.08);
  border-bottom: 1px solid rgba(60, 60, 67, 0.08);
}

.sy-zhibiao-xiang {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.sy-zhibiao-biaoqian {
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-zhibiao-zhi {
  font-size: 14px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.sy-zhibiao-zhi.is-lv { color: #1a8f34; }
.sy-zhibiao-zhi.is-hong { color: #d9362e; }

.sy-jiedian-haxi {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
}

.sy-haxi-wenben {
  font-size: 11px;
  color: #0062cc;
}

.sy-jiedian-cuowu {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  padding: 8px 10px;
  margin-bottom: 10px;
  border-radius: 8px;
  font-size: 10px;
  line-height: 1.5;
  color: #d9362e;
  background: rgba(255, 59, 48, 0.08);
}

.sy-jiedian-anniu {
  width: 100%;
}

.sy-biaoge-tou {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sy-biaoge-tubiao {
  color: var(--el-color-primary);
}

.sy-kuai-haoma {
  font-weight: 650;
  color: var(--el-color-primary);
  font-variant-numeric: tabular-nums;
}

.sy-zhaiyao {
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-shijian {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-kuai-xiangqing {
  padding: 12px 18px;
  background: rgba(0, 122, 255, 0.035);
  border-radius: 10px;
  margin: 8px 0;
}

.sy-xiangqing-hang {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 5px 0;
  font-size: 11px;
}

.sy-xiangqing-biaoqian {
  flex: 0 0 72px;
  color: var(--sy-cizi);
}

.sy-xiangqing-haxi,
.sy-xiangqing-shuju {
  flex: 1;
  word-break: break-all;
  white-space: pre-wrap;
  font-size: 10px;
  color: #1d1d1f;
}

@keyframes syDanru {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 1200px) {
  .sy-tongji-kapian { min-height: 88px; padding: 12px; gap: 10px; }
  .sy-tongji-tubiao { width: 38px; height: 38px; flex-basis: 38px; }
  .sy-tongji-zhi { font-size: 20px; }
}
</style>
