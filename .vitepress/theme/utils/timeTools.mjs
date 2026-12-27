import dayjs from "dayjs";

/**
 * 获取今日、本周、本月、本年的剩余时间与进度。
 * 进度按当前时刻与周期边界之间的毫秒数计算，不再只按已过自然日取整，
 * 因此周期刚开始时也会随着时间推进，而不是整天停留在 0.00%。
 *
 * @param {import("dayjs").Dayjs} [current] 当前时间，默认取本地浏览器当前时间
 * @return {Object} 包含 day、week、month 和 year 的剩余时间信息
 */
export const getTimeRemaining = (current) => {
  const now = current || dayjs();
  const dayText = {
    day: "今日",
    week: "本周",
    month: "本月",
    year: "本年",
  };
  const MINUTES_PER_DAY = 24 * 60;
  const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
  const MILLISECONDS_PER_HOUR = 60 * 60 * 1000;
  const MILLISECONDS_PER_MINUTE = 60 * 1000;

  const getRemaining = (boundary, remainingDays) => {
    const remainingMs = Math.max(0, boundary.diff(now));
    if (remainingMs < MILLISECONDS_PER_MINUTE) {
      return {
        remaining: remainingMs === 0 ? 0 : Math.ceil(remainingMs / 1000),
        remainingUnit: "秒",
      };
    }
    if (remainingMs < MILLISECONDS_PER_HOUR) {
      return {
        remaining: Math.ceil(remainingMs / MILLISECONDS_PER_MINUTE),
        remainingUnit: "分钟",
      };
    }
    if (remainingMs < MILLISECONDS_PER_DAY) {
      return {
        remaining: Math.ceil(remainingMs / MILLISECONDS_PER_HOUR),
        remainingUnit: "小时",
      };
    }
    return { remaining: remainingDays, remainingUnit: "天" };
  };

  /** 保留常用的两位小数；接近周期起点时自适应增加精度，避免非零进度显示为 0.00%。 */
  const getPercentageText = (ratio) => {
    if (ratio <= 0) return "0.00";
    if (ratio >= 1) return "100.00";

    const percentage = ratio * 100;
    const decimals = Math.min(10, Math.max(2, Math.ceil(-Math.log10(percentage)) + 2));
    return percentage.toFixed(decimals);
  };

  const getProgress = (start, boundary) => {
    const duration = boundary.diff(start);
    const elapsed = Math.min(Math.max(now.diff(start), 0), duration);
    const ratio = duration > 0 ? elapsed / duration : 0;

    return {
      percentage: ratio * 100,
      percentageText: getPercentageText(ratio),
    };
  };

  /** 周 / 月 / 年用准确的周期毫秒数计算进度，剩余天数仍按自然日显示。 */
  const getDifferenceByPeriod = (unit) => {
    const start = now.startOf(unit);
    const nextStart = start.add(1, unit);
    const totalDays = nextStart.startOf("day").diff(start.startOf("day"), "day");
    const passedDays = now.startOf("day").diff(start.startOf("day"), "day");

    return {
      name: dayText[unit],
      total: totalDays,
      passed: passedDays,
      ...getProgress(start, nextStart),
      ...getRemaining(nextStart, totalDays - passedDays),
    };
  };

  const getDayDifference = () => {
    const dayStart = now.startOf("day");
    const nextStart = dayStart.add(1, "day");

    return {
      name: dayText.day,
      total: MINUTES_PER_DAY,
      passed: now.diff(dayStart, "minute"),
      ...getProgress(dayStart, nextStart),
      ...getRemaining(nextStart, 1),
    };
  };

  return {
    day: getDayDifference(),
    week: getDifferenceByPeriod("week"),
    month: getDifferenceByPeriod("month"),
    year: getDifferenceByPeriod("year"),
  };
};

export default getTimeRemaining;
