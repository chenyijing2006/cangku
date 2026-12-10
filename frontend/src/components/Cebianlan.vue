<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Refresh, Link } from '@element-plus/icons-vue';
import { jianchaHouduanJiankang } from '../api/syQingqiu.js';
import {
  syChufaQuanwangShuaxin,
  syQuanwangShuaxinZhong,
} from './gongju/syShuaxinTongzhi.js';

const route = useRoute();
const router = useRouter();

const caidanLiebiao = [
  {
    lujing: '/jiankong',
    biaoti: '联盟链节点监控',
    tubiao: 'Monitor',
    shuoming: '3 节点巡检 · 账本一致性',
  },
  {
    lujing: '/luru',
    biaoti: '跨境流转与存证',
    tubiao: 'EditPen',
    shuoming: '建档 · 流转 · 单证存证',
  },
  {
    lujing: '/chaxun',
    biaoti: '扫码溯源与验真',
    tubiao: 'Search',
    shuoming: '全链时间轴 · 指纹验真',
  },
];

const dangqianLujing = computed(() => route.path);

function tiaozhuan(lujing) {
  if (lujing !== route.path) router.push(lujing);
}

function shuaxinQuanwang() {
  syChufaQuanwangShuaxin();
  jianchaHouduan();
}

const houduanZaixian = ref(false);
let jianchaJishiqi = null;

async function jianchaHouduan() {
  try {
    const jieguo = await jianchaHouduanJiankang();
    houduanZaixian.value = jieguo?.zhuangtai === 'ok';
  } catch (err) {
    houduanZaixian.value = false;
  }
}

onMounted(() => {
  jianchaHouduan();
  jianchaJishiqi = setInterval(jianchaHouduan, 15000);
});
onUnmounted(() => {
  if (jianchaJishiqi) clearInterval(jianchaJishiqi);
});
</script>

<template>
  <aside class="sy-cebianlan">
    <!-- 品牌 -->
    <div class="sy-pinpai">
      <div class="sy-pinpai-tubiao">
        <el-icon :size="21"><Link /></el-icon>
        <span class="sy-pinpai-guang"></span>
      </div>
      <div class="sy-pinpai-wenzi">
        <div class="sy-pinpai-biaoti">自贸港跨境溯源</div>
        <div class="sy-pinpai-fubiaoti">BLOCKCHAIN TRACEABILITY</div>
      </div>
    </div>

    <div class="sy-fengexian"></div>

    <!-- 导航 -->
    <div class="sy-caidan-qu">
      <div class="sy-caidan-biaoti">功能模块</div>
      <nav class="sy-caidan">
        <button
          v-for="(xiang, suoyin) in caidanLiebiao"
          :key="xiang.lujing"
          type="button"
          class="sy-caidan-xiang"
          :class="{ 'is-active': dangqianLujing === xiang.lujing }"
          @click="tiaozhuan(xiang.lujing)"
        >
          <span class="sy-caidan-xuhao">0{{ suoyin + 1 }}</span>
          <el-icon class="sy-caidan-tubiao" :size="18">
            <component :is="xiang.tubiao" />
          </el-icon>
          <span class="sy-caidan-wenzi">
            <span class="sy-caidan-ming">{{ xiang.biaoti }}</span>
            <span class="sy-caidan-shuoming">{{ xiang.shuoming }}</span>
          </span>
          <span class="sy-caidan-jiantou">›</span>
        </button>
      </nav>
    </div>

    <!-- 底部状态 -->
    <div class="sy-cebianlan-dibu">
      <div class="sy-zhuangtai-kapian">
        <div class="sy-zhuangtai-tou">
          <span class="sy-zhuangtai-biaoqian">SYSTEM STATUS</span>
          <span class="sy-zhuangtai-dian" :class="houduanZaixian ? 'is-zaixian' : 'is-lixian'"></span>
        </div>
        <div class="sy-zhuangtai-ming">{{ houduanZaixian ? '业务后端运行中' : '业务后端未连接' }}</div>
        <div class="sy-zhuangtai-shuoming">
          {{ houduanZaixian ? 'API · 127.0.0.1:4000' : '请启动 backend/index.js' }}
        </div>
      </div>

      <button
        type="button"
        class="sy-shuaxin-anniu"
        :disabled="syQuanwangShuaxinZhong"
        @click="shuaxinQuanwang"
      >
        <el-icon :size="15" :class="{ 'is-zhuan': syQuanwangShuaxinZhong }">
          <Refresh />
        </el-icon>
        <span>{{ syQuanwangShuaxinZhong ? '刷新中…' : '刷新全网状态' }}</span>
      </button>
      <div class="sy-banquan">Powered by Blockchain · DEMO</div>
    </div>
  </aside>
</template>

<style scoped>
.sy-cebianlan {
  width: 256px;
  flex: 0 0 256px;
  height: 100vh;
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  padding: 24px 16px 18px;
  color: #fff;
  background: linear-gradient(175deg, #24374d 0%, var(--sy-cebianlan-boli) 55%, #162434 100%);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 4px 0 28px rgba(15, 23, 42, 0.14);
  z-index: 10;
}

.sy-pinpai {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px;
}

.sy-pinpai-tubiao {
  position: relative;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: #fff;
  background: linear-gradient(140deg, #4facfe 0%, #007aff 100%);
  box-shadow: 0 5px 16px rgba(0, 122, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  overflow: hidden;
}

.sy-pinpai-guang {
  position: absolute;
  top: -12px;
  left: -8px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  filter: blur(6px);
}

.sy-pinpai-biaoti {
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.sy-pinpai-fubiaoti {
  margin-top: 4px;
  font-size: 8px;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.45);
}

.sy-fengexian {
  height: 1px;
  margin: 22px 8px 20px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.16), transparent);
}

.sy-caidan-qu {
  flex: 1;
  min-height: 0;
}

.sy-caidan-biaoti {
  padding: 0 12px 12px;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.38);
}

.sy-caidan {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.sy-caidan-xiang {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 10px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.22s ease, color 0.22s ease, transform 0.16s var(--sy-tanxing-quxian);
}

.sy-caidan-xiang::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 0;
  border-radius: 0 3px 3px 0;
  background: #4facfe;
  transform: translateY(-50%);
  transition: height 0.24s var(--sy-tanxing-quxian);
}

.sy-caidan-xiang:hover {
  background: rgba(255, 255, 255, 0.075);
  color: #fff;
}

.sy-caidan-xiang:active {
  transform: scale(0.985);
}

.sy-caidan-xiang.is-active {
  background: linear-gradient(100deg, rgba(0, 122, 255, 0.92), rgba(0, 98, 204, 0.82));
  color: #fff;
  box-shadow: 0 6px 18px rgba(0, 122, 255, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}

.sy-caidan-xiang.is-active::before {
  height: 20px;
  background: #fff;
}

.sy-caidan-xuhao {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.35);
  font-variant-numeric: tabular-nums;
}

.sy-caidan-xiang.is-active .sy-caidan-xuhao {
  color: rgba(255, 255, 255, 0.8);
}

.sy-caidan-tubiao {
  flex: 0 0 auto;
}

.sy-caidan-wenzi {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.sy-caidan-ming {
  font-size: 13px;
  font-weight: 550;
}

.sy-caidan-shuoming {
  margin-top: 3px;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.48);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sy-caidan-xiang.is-active .sy-caidan-shuoming {
  color: rgba(255, 255, 255, 0.78);
}

.sy-caidan-jiantou {
  font-size: 17px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.3);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.sy-caidan-xiang:hover .sy-caidan-jiantou,
.sy-caidan-xiang.is-active .sy-caidan-jiantou {
  opacity: 1;
  transform: translateX(0);
}

.sy-cebianlan-dibu {
  padding-top: 14px;
}

.sy-zhuangtai-kapian {
  padding: 12px 12px 11px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.055);
  margin-bottom: 10px;
}

.sy-zhuangtai-tou {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sy-zhuangtai-biaoqian {
  font-size: 8px;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.4);
}

.sy-zhuangtai-dian {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.sy-zhuangtai-dian.is-zaixian {
  background: #28cd41;
  animation: syMaichong 2.4s ease-in-out infinite;
}

.sy-zhuangtai-dian.is-lixian {
  background: #ff6b61;
  animation: syJingbaoMaichong 1.8s ease-in-out infinite;
}

.sy-zhuangtai-ming {
  margin-top: 8px;
  font-size: 12px;
  font-weight: 550;
  color: rgba(255, 255, 255, 0.92);
}

.sy-zhuangtai-shuoming {
  margin-top: 3px;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.42);
}

.sy-shuaxin-anniu {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.85);
  font-size: 11px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.16s var(--sy-tanxing-quxian);
}

.sy-shuaxin-anniu:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.14);
}

.sy-shuaxin-anniu:active:not(:disabled) {
  transform: scale(0.98);
}

.sy-shuaxin-anniu:disabled {
  opacity: 0.6;
  cursor: default;
}

.is-zhuan {
  animation: syXuanzhuan 0.9s linear infinite;
}

@keyframes syXuanzhuan {
  to {
    transform: rotate(360deg);
  }
}

.sy-banquan {
  margin-top: 12px;
  text-align: center;
  font-size: 9px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.26);
}

@media (max-width: 900px) {
  .sy-cebianlan {
    width: 72px;
    flex-basis: 72px;
    padding: 18px 10px;
  }
  .sy-pinpai-wenzi,
  .sy-caidan-biaoti,
  .sy-caidan-wenzi,
  .sy-caidan-jiantou,
  .sy-banquan,
  .sy-zhuangtai-kapian {
    display: none;
  }
  .sy-pinpai {
    justify-content: center;
    padding: 0;
  }
  .sy-caidan-xiang,
  .sy-shuaxin-anniu {
    justify-content: center;
    padding: 12px 0;
  }
  .sy-caidan-xuhao {
    display: none;
  }
  .sy-shuaxin-anniu span {
    display: none;
  }
}
</style>
