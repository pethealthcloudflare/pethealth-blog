import { GRAB_LINK } from "../consts";

export type Service = {
	id: string;
	icon: string;
	name: string;
	short: string;
	points: string[];
	link?: { href: string; label: string };
};

export const SERVICES: Service[] = [
	{
		id: "kham-benh",
		icon: "ph-stethoscope",
		name: "Khám và tư vấn",
		short: "Bác sĩ khám trực tiếp, hỏi kỹ diễn biến và tư vấn phù hợp với từng bé.",
		points: [
			"Bác sĩ khám trực tiếp, hỏi kỹ diễn biến và tư vấn phù hợp với từng chó, mèo",
			"Khi đến khám, chủ nuôi kể lại bé có dấu hiệu từ lúc nào, mấy lần, có kèm dấu hiệu gì khác",
			"Bé có dấu hiệu nặng như nôn liên tục, bỏ ăn, lờ đờ, tiêu chảy có máu thì đưa đi khám ngay",
		],
	},
	{
		id: "tiem-phong",
		icon: "ph-syringe",
		name: "Tiêm phòng",
		short: "Khám, đo nhiệt độ và kiểm tra vắc xin cùng chủ nuôi trước mỗi mũi tiêm.",
		points: [
			"Khám cho bé, nghe tim phổi, kiểm tra tai",
			"Đo nhiệt độ cho bé trước khi tiêm",
			"Lấy vắc xin ra từ tủ mát ngay trước khi tiêm",
			"Cùng chủ nuôi xác nhận vắc xin phòng bệnh gì, số lô và hạn dùng",
			"Dán tem và số lô vắc xin vào sổ tiêm, kèm ngày nhắc mũi sau",
		],
	},
	{
		id: "test-nhanh",
		icon: "ph-test-tube",
		name: "Test nhanh Parvo",
		short: "Các chi nhánh có test nhanh Parvo, cho kết quả trong khoảng 10 phút.",
		points: [
			"Chi nhánh PetHealth có test nhanh Parvo, cho kết quả trong khoảng 10 phút",
			"Chó con bỏ ăn, nôn, tiêu chảy có máu, lờ đờ hoặc sốt: đưa đi khám ngay, không chờ qua đêm",
			"Bác sĩ khám và làm test nhanh khi cần",
		],
	},
	{
		id: "noi-tru",
		icon: "ph-bed",
		name: "Nội trú điều trị",
		short: "Bác sĩ báo rõ chi phí khi lên phác đồ và theo dõi bé suốt thời gian nằm viện.",
		points: [
			"Khi lên phác đồ điều trị, bác sĩ báo rõ chi phí với chủ nuôi",
			"Bác sĩ theo dõi và điều trị theo chỉ định trong suốt thời gian nằm viện",
			"Đến bữa, nhân viên cho ăn, vuốt ve để các bé bớt sợ",
			"Ngày đón về, chủ nuôi được dặn kỹ cách chăm sóc tiếp ở nhà",
		],
	},
	{
		id: "luu-tru",
		icon: "ph-house-line",
		name: "Lưu trú dịp Tết",
		short: "Cả 23 chi nhánh nhận gửi chó mèo dịp Tết, mỗi bé một lồng riêng.",
		points: [
			"Cả 23 chi nhánh nhận lưu trú dịp Tết, mỗi bé chó, mèo ở một lồng riêng",
			"Điều kiện: sổ tiêm còn hạn, đã phòng ve, không mắc bệnh dễ lây, sức khỏe bình thường",
			"Mỗi chi nhánh có số chỗ có hạn, nên gọi giữ chỗ từ sớm",
			"Ngày nhận, ngày trả mỗi chi nhánh khác nhau, hỏi luôn khi đặt",
		],
	},
	{
		id: "tam-ve-sinh",
		icon: "ph-drop",
		name: "Tắm và vệ sinh 6 bước",
		short: "Ưu đãi cùng GrabCar Thú Cưng: gói tắm và vệ sinh 6 bước đồng giá 29.000đ.",
		points: [
			"Gói tắm và vệ sinh 6 bước đồng giá 29.000đ khi đổi 100 GrabXu (giá gốc 150.000đ đến 650.000đ)",
			"Giảm đến 100.000đ khi đặt GrabCar Thú Cưng đến chi nhánh PetHealth tại Hà Nội và TP.HCM",
			"Đặt lịch trước qua hotline hoặc link đăng ký, đưa mã ưu đãi ở quầy lễ tân",
			"Ưu đãi có hiệu lực đến 30/10/2027, số lượng voucher có hạn",
		],
		link: { href: GRAB_LINK, label: "Đăng ký lịch tắm 29.000đ" },
	},
];
