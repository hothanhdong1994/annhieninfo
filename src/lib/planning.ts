import {
  activityForDate,
  candidates,
  solarToLunar,
  mod,
  parseDate,
} from "./calendar";

export const purposeRules = {
  "Khai trương": {
    officers: [2, 8, 10],
    why: "Trực Mãn, Thành hoặc Khai được nguồn tham khảo xếp phù hợp khai mở; không dùng Trực Trừ.",
    scope:
      "Mở cơ sở kinh doanh; không suy rộng sang mọi việc ký kết hoặc giao dịch.",
  },
  "Cưới hỏi": {
    officers: [3, 4, 8, 10],
    why: "Chọn Trực Bình, Định, Thành hoặc Khai cho việc kết hôn; loại Trực Trừ và Mãn.",
    scope:
      "Lễ cưới. Đính hôn/cầu hôn có thể theo bộ quy tắc khác; ngày sinh hai người chỉ dùng để loại đối xung chi.",
  },
  "Nhập trạch": {
    officers: [8],
    why: "Dùng Trực Thành cho việc chuyển vào nhà mới. Nguồn không xếp việc chuyển nhà vào Trực Chấp.",
    scope:
      "Chuyển vào ở. Tân gia/tiệc mừng nhà mới không đồng nghĩa nhập trạch, nên không tự lấy các trực dành cho tiệc tân gia.",
  },
  "Động thổ": {
    officers: [8],
    why: "Dùng Trực Thành cho khởi công xây dựng; Trực Khai được nguồn ghi tránh động thổ.",
    scope:
      "Khởi công/động thổ. Không dùng bộ này cho tháo dỡ hoặc sửa chữa; kết quả có thể trùng nhập trạch theo cùng nguồn.",
  },
  "Xuất hành": {
    officers: [3],
    why: "Trực Bình được ghi phù hợp di chuyển; nguồn ghi tránh xuất hành ở Trực Trừ và Chấp.",
    scope:
      "Chọn ngày cho chuyến đi theo quy ước hẹp này; không tính hướng xuất hành, giờ khởi hành hay lịch trình.",
  },
} as const;
export type PlanningPurpose = keyof typeof purposeRules;
export const PLANNING_RULE_VERSION = "AN-PURPOSE-1";
export const PLANNING_SOURCE =
  "https://www.shengchi.com.au/services/personal-analysis/personal-services";
export function isPlanningPurpose(value: string): value is PlanningPurpose {
  return Object.hasOwn(purposeRules, value);
}
export function planDays(
  start: string,
  end: string,
  purpose: PlanningPurpose,
  options: {
    birthday?: string;
    partnerBirthday?: string;
    excludeTaboo?: boolean;
    weekendsOnly?: boolean;
  } = {},
) {
  if (!isPlanningPurpose(purpose))
    throw Error("Chọn một việc dự định trong danh sách.");
  if (options.partnerBirthday && purpose !== "Cưới hỏi")
    throw Error("Ngày sinh người thứ hai chỉ áp dụng cho cưới hỏi.");
  const partner = options.partnerBirthday
    ? solarToLunar(options.partnerBirthday)
    : null;
  if (options.partnerBirthday && !partner)
    throw Error("Ngày sinh người thứ hai không hợp lệ.");
  const baseline = candidates(start, end, options);
  let rejectedPurpose = 0,
    rejectedPartner = 0,
    rejectedWeekend = 0;
  const matches = baseline.flatMap((entry) => {
    const activity = activityForDate(entry.date);
    if (
      !activity ||
      !(purposeRules[purpose].officers as readonly number[]).includes(
        activity.officerIndex,
      )
    ) {
      rejectedPurpose++;
      return [];
    }
    if (partner && entry.dayBranch === mod(partner.lunarYear + 8 + 6, 12)) {
      rejectedPartner++;
      return [];
    }
    if (
      options.weekendsOnly &&
      ![0, 6].includes(parseDate(entry.date)!.getUTCDay())
    ) {
      rejectedWeekend++;
      return [];
    }
    return [
      {
        entry,
        officer: activity.officerName,
        termStart: activity.termStart,
        reason: purposeRules[purpose].why,
      },
    ];
  });
  return {
    matches,
    baselineCount: baseline.length,
    rejectedPurpose,
    rejectedPartner,
    rejectedWeekend,
    purpose,
    ruleVersion: PLANNING_RULE_VERSION,
  };
}
