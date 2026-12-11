const labels:Record<string,[string,string]>={
 'mung-mot':['Mùng Một hằng tháng','Lời tưởng nhớ gia tiên trong ngày đầu tháng.'],
 'ngay-ram':['Ngày rằm','Lời nguyện giản dị, gìn giữ lòng biết ơn.'],
 'dau-nam':['Lời nguyện đầu năm','Gửi một lời tri ân, đón một khởi đầu bình an.'],
 'gio-gia-tien':['Giỗ gia tiên','Bữa cơm giỗ, lời tưởng nhớ và bản in có tên người thân.'],
 'nhap-trach':['Về nhà mới','Chuẩn bị nơi ở và lời nguyện cho mái ấm.'],
 'khai-truong':['Khai trương','Khởi đầu công việc với lòng biết ơn và chữ tín.'],
 'ram-thang-bay':['Rằm tháng Bảy','Tưởng nhớ gia tiên, thực hành lòng hiếu kính.'],
 'thanh-minh':['Thanh minh','Chuẩn bị tảo mộ hoặc tưởng nhớ người thân tại nhà.'],
 'doan-ngo':['Đoan ngọ','Mâm lễ gợi ý ngày mùng Năm tháng Năm, theo nếp nhà.'],
 'trung-thu':['Trung thu','Bánh trái, sum họp và lời tưởng nhớ gia tiên.'],
 'ong-cong-ong-tao':['Ông Công ông Táo','Chuẩn bị phần lễ tiễn Táo quân cuối năm.'],
 'tat-nien':['Tất niên','Mâm cơm cuối năm và lời khấn gia tiên.'],
 'giao-thua':['Giao thừa','Phân biệt phần lễ trong nhà và ngoài trời.'],
 'mung-mot-tet':['Mùng Một Tết','Mâm cơm gia tiên và lời khấn đầu xuân.'],
 'mung-hai-tet':['Mùng Hai Tết','Tiếp nối nếp nhà, sum họp cùng người thân.'],
 'hoa-vang':['Hóa vàng, tiễn gia tiên','Phần lễ sau Tết theo nếp từng gia đình.'],
};
export const prayerLabel=(id:string,fallback:string)=>labels[id]?.[0]||fallback;
export const prayerSummary=(id:string,fallback:string)=>labels[id]?.[1]||fallback;
