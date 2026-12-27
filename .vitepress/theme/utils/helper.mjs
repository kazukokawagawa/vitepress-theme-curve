import { mainStore } from "@/store";
import { scrollTo } from "@/utils/lenis.mjs";
import { throttle } from "lodash-es";

/**
 * 计算滚动高度和滚动百分比
 * @param {number} [scrollY] - Lenis 传入的当前滚动位置
 */
export const calculateScroll = throttle(
  (scrollY) => {
    try {
      if (typeof window === "undefined" || typeof document === "undefined") return false;
      const store = mainStore();
      const currentScrollY =
        typeof scrollY === "number" && Number.isFinite(scrollY)
          ? scrollY
          : window.scrollY || window.pageYOffset || 0;
      const safeScrollY = Math.max(0, currentScrollY);
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const nextHeight = Number(safeScrollY.toFixed(0));
      const rawPercentage = totalHeight > 0 ? (safeScrollY / totalHeight) * 100 : 0;
      const nextPercentage = Math.min(Math.max(Number(rawPercentage.toFixed(0)), 0), 100);
      const prev = store.scrollData;
      const nextDirection =
        nextHeight > prev.height
          ? "down"
          : nextHeight < prev.height
            ? "up"
            : prev.direction;
      if (
        prev.height === nextHeight &&
        prev.percentage === nextPercentage &&
        prev.direction === nextDirection
      ) {
        return;
      }
      // 储存计算结果
      store.scrollData = {
        height: nextHeight,
        percentage: nextPercentage,
        direction: nextDirection,
      };
    } catch (error) {
      console.error("计算滚动时出现错误：", error);
    }
  },
  50,
  { leading: true, trailing: true },
);

/**
 * 平滑滚动至目标高度或元素
 * @param {number|HTMLElement|string} target - 目标高度、元素或选择器
 * @param {object} [options] - Lenis 滚动参数
 */
export const smoothScrolling = (target = 0, options = {}) => {
  try {
    const safeOptions = options && typeof options === "object" ? options : {};
    if (typeof target === "number") return scrollTo(target, safeOptions);
    if (target instanceof HTMLElement || (typeof target === "string" && target.startsWith("#"))) {
      return scrollTo(target, { offset: -80, ...safeOptions });
    }
    return scrollTo(0, safeOptions);
  } catch (error) {
    console.error("平滑滚动出错：", error);
    return false;
  }
};

/**
 * 格式化时间戳为相应的日期格式
 * 如果时间戳表示的时间为7天内，则返回 'n天内'
 * 如果时间戳表示的时间为7天之后但在当年，则返回 '月/日'
 * 如果时间戳表示的时间在当年之前，则返回 '年/月/日'
 * @param {number} timestamp - 时间戳（以毫秒为单位）
 * @return {string} 返回日期格式的字符串
 */
export const formatTimestamp = (timestamp) => {
  let now = new Date();
  // 获取今天0点
  let today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // 获取昨天0点
  let yesterday = new Date(today.getTime() - 1000 * 60 * 60 * 24);
  let targetDate = new Date(timestamp);
  // 是否为昨天
  if (targetDate >= yesterday && targetDate < today) {
    return "1天前";
  } else {
    let difference = Math.floor((today - targetDate) / (1000 * 60 * 60 * 24));
    if (difference <= 0) {
      return "今日内";
    } else if (difference < 7) {
      return `${difference}天前`;
    } else {
      let year = targetDate.getFullYear();
      let month = targetDate.getMonth() + 1;
      let day = targetDate.getDate();
      if (year === now.getFullYear()) {
        return `${month}/${day}`;
      } else {
        return `${year}/${month}/${day}`;
      }
    }
  }
};

/**
 * 计算给定日期与当前日期相差的天数
 * @param {string} dateStr - 要计算差值的日期，为字符串形式
 * @returns {number} 天数差值
 */
export const daysFromNow = (dateStr) => {
  const currentDate = new Date();
  const inputDate = new Date(dateStr);
  const timeDiff = currentDate - inputDate;
  const dayDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  return dayDiff;
};

// 仅按本地日历年月日解析，避免日期字符串在不同时区偏移。
const parseCalendarDate = (value) => {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const match = /^(?:(\d{4})-)?(\d{1,2})-(\d{1,2})$/.exec(String(value ?? "").trim());
  if (!match) return null;
  const year = Number(match[1] || new Date().getFullYear());
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
};

/** 格式化为中文月日，不补零（例如：9月7日）。 */
export const formatMonthDay = (value) => {
  const date = parseCalendarDate(value);
  return date ? `${date.getMonth() + 1}月${date.getDate()}日` : "";
};

/** 计算已经完整经过的日历年数，不将天数除以 365。 */
export const calendarYearsSince = (startValue, currentValue = new Date()) => {
  const current = parseCalendarDate(currentValue);
  const start = parseCalendarDate(startValue);
  if (!start || !current) return null;

  let years = current.getFullYear() - start.getFullYear();
  const anniversaryNotReached =
    current.getMonth() < start.getMonth() ||
    (current.getMonth() === start.getMonth() && current.getDate() < start.getDate());
  if (anniversaryNotReached) years -= 1;
  return Math.max(years, 0);
};

/**
 * 随机前往一篇文章
 * @param {Object} postData - 文章数据
 * @returns {number} 天数差值
 */
let lastIndex = -1;
export const shufflePost = (postData) => {
  let randomIndex;
  do {
    // 随机生成一个索引值
    randomIndex = Math.floor(Math.random() * postData.length);
  } while (randomIndex === lastIndex && postData.length > 1);
  // 更新上一次的索引值
  lastIndex = randomIndex;
  // 随机文章
  const randomPost = postData[randomIndex];
  console.log(randomPost);
  // 跳转到随机文章
  return randomPost.regularPath;
};

/**
 * 复制文本到剪贴板
 * @param {string} data 要复制到剪贴板的文本
 */
export const copyText = async (data) => {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(data);
      $message.success("复制成功，在转载时请标注本文地址");
    } catch (error) {
      console.error("复制出错：", error);
      $message.error("复制出现错误，请重试");
    }
  } else {
    // 如果浏览器不支持 navigator.clipboard
    const textArea = document.createElement("textarea");
    textArea.value = data;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      $message.success("复制成功，在转载时请标注本文地址");
    } catch (err) {
      console.error("复制出错：", err);
      $message.error("复制出现错误，请重试");
    } finally {
      document.body.removeChild(textArea);
    }
  }
};

/**
 * 图片 URL 复制到剪贴板
 * @param {string} imageURL 要复制到剪贴板的图片的URL
 */
export const copyImage = async (imageURL) => {
  if (!navigator.clipboard) {
    console.error("浏览器不支持 Clipboard API");
    return;
  }
  try {
    const response = await fetch(imageURL);
    const blob = await response.blob();
    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob,
      }),
    ]);
    console.log("图片已复制到剪贴板");
    $message.success("图片已复制到剪贴板");
  } catch (error) {
    console.error("复制图片出错：", error);
    $message.error("复制图片错误，请重试");
  }
};

/**
 * 下载图片
 * @param {string} imageUrl 要下载的图片的URL地址
 */
export const downloadImage = (imageUrl) => {
  try {
    // 获取当前日期并转换为字符串形式，作为文件名
    const date = new Date();
    const timestamp = date.toISOString().replace(/[:.]/g, "-");
    const imageName = `image-${timestamp}.jpg`;
    const anchor = document.createElement("a");
    anchor.download = imageName;
    anchor.href = imageUrl;
    anchor.target = "_blank";
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } catch (error) {
    console.error("下载图片出错：", error);
    $message.error("下载图片错误，请重试");
  }
};

/**
 * 获取根据当前时间的问候语
 * @returns {string} 当前时间对应的问候语
 */
export const getGreetings = () => {
  const hour = new Date().getHours();
  let hello;
  if (hour < 6) {
    hello = "凌晨好，夜深了。";
  } else if (hour < 9) {
    hello = "早上好，昨晚睡得怎么样？";
  } else if (hour < 12) {
    hello = "上午好，今天也要加油哦！";
  } else if (hour < 14) {
    hello = "中午好，吃饱了精神好！";
  } else if (hour < 17) {
    hello = "下午好，继续加油！";
  } else if (hour < 19) {
    hello = "傍晚好，是时候放松一下了！";
  } else if (hour < 22) {
    hello = "晚上好，是时候休息了！";
  } else {
    hello = "夜深了，明天继续加油！";
  }
  return hello;
};

// 打乱数组 - Fisher-Yates 洗牌算法
export const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // 解构赋值进行元素互换
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

// 特殊纪念日置灰；个人纪念日和节日仅弹窗，不改变全站颜色。
export const specialDayGray = (siteDate = "2025-04-29") => {
  const specialDays = [
    { date: "4-4", name: "清明节" },
    { date: "5-12", name: "汶川大地震纪念日" },
    { date: "7-7", name: "中国人民抗日战争纪念日" },
    { date: "9-18", name: "九·一八事变纪念日" },
    { date: "11-20", name: "跨性别追念日" },
    { date: "12-13", name: "南京大屠杀死难者国家公祭日" },
  ];
  const personalDays = [
    { date: siteDate, name: "建站纪念日" },
    { date: "3-24", name: "池鱼 HRT 纪念日" },
    { date: "9-7", name: "池鱼生日" },
  ];
  const nationalDays = [
    { date: "1-1", name: "元旦" },
    { date: "5-1", name: "劳动节" },
    { date: "10-1", name: "国庆节" },
  ];
  // 获取当天日期
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();
  const currentDate = `${month}-${day}`;
  const matchesToday = (dateValue) => {
    const date = String(dateValue ?? "").match(/^(?:(\d{4})-)?(\d{1,2})-(\d{1,2})$/);
    if (!date) return false;
    return (
      Number(date[2]) === month &&
      Number(date[3]) === day &&
      (!date[1] || Number(date[1]) === year)
    );
  };
  // 查找纪念日
  const specialDay = specialDays.find((day) => day.date === currentDate);
  if (specialDay) {
    document.documentElement.classList.add("gray");
    if (typeof $message !== "undefined") {
      $message.info(`今天是${specialDay.name}，特此默哀`, {
        duration: 8000,
        close: true,
      });
    }
  }

  const personalDay = personalDays.find((day) => matchesToday(day.date));
  if (personalDay && typeof $message !== "undefined") {
    $message.info(`今天是${personalDay.name}，祝贺一下吧！`, {
      duration: 8000,
      close: true,
    });
  }

  const nationalDay = nationalDays.find((day) => matchesToday(day.date));
  let lunarHoliday = "";
  try {
    const chineseCalendar = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
      month: "numeric",
      day: "numeric",
    });
    const getLunarDate = (date) => {
      const parts = chineseCalendar.formatToParts(date);
      return {
        month: Number(parts.find((part) => part.type === "month")?.value),
        day: Number(parts.find((part) => part.type === "day")?.value),
      };
    };
    const lunarToday = getLunarDate(today);
    const tomorrow = new Date(today);
    tomorrow.setDate(day + 1);
    const lunarTomorrow = getLunarDate(tomorrow);
    if (lunarToday.month === 1 && lunarToday.day === 1) lunarHoliday = "春节";
    if (lunarToday.month === 1 && lunarToday.day === 15) lunarHoliday = "元宵节";
    if (lunarToday.month === 5 && lunarToday.day === 5) lunarHoliday = "端午节";
    if (lunarToday.month === 8 && lunarToday.day === 15) lunarHoliday = "中秋节";
    if (lunarTomorrow.month === 1 && lunarTomorrow.day === 1) lunarHoliday = "除夕";
  } catch (error) {
    console.warn("无法读取农历节日：", error);
  }
  const holidayName = nationalDay?.name || lunarHoliday;
  if (holidayName && typeof $message !== "undefined") {
    $message.info(`今天是${holidayName}，节日快乐！`, {
      duration: 8000,
      close: true,
    });
  }
};
