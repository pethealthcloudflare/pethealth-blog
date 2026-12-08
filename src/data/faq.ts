import { BRANCH_COUNT, HOTLINE, REGION_COUNT } from "../consts";

export type FaqItem = { q: string; a: string };

export const FAQ: FaqItem[] = [
	{
		q: "Đặt lịch khám ở PetHealth thế nào?",
		a: `Gọi hotline ${HOTLINE} hoặc gọi, nhắn tin cho chi nhánh gần nhà. Trang Đặt lịch khám giúp soạn sẵn thông tin để gọi hoặc nhắn cho chi nhánh nhanh hơn.`,
	},
	{
		q: "PetHealth có bao nhiêu chi nhánh?",
		a: `${BRANCH_COUNT} chi nhánh: ${REGION_COUNT["ha-noi"]} ở Hà Nội, ${REGION_COUNT["cac-tinh"]} ở các tỉnh phía Bắc và ${REGION_COUNT["tp-hcm"]} ở TP.HCM. Địa chỉ và số điện thoại từng nơi có ở trang Chi nhánh.`,
	},
	{
		q: "Chi nhánh có test nhanh Parvo không?",
		a: "Có. Chi nhánh PetHealth có test nhanh Parvo, cho kết quả trong khoảng 10 phút. Bác sĩ khám và làm test khi cần.",
	},
	{
		q: "Chó mèo con tiêu chảy thì nên chờ bao lâu?",
		a: "Không nên chờ quá 24 giờ mới đưa đi khám. Nếu phân có máu, bé bỏ ăn hoặc lờ đờ thì đi khám ngay, không chờ qua đêm.",
	},
	{
		q: "Có nên cho chó mèo uống thuốc của người không?",
		a: "Không. Đừng tự cho chó mèo uống thuốc của người, kể cả loại cả nhà vẫn hay dùng. Paracetamol, ibuprofen rất độc với mèo.",
	},
	{
		q: "Nằm viện thì chi phí được báo thế nào?",
		a: "Khi lên phác đồ điều trị, bác sĩ báo rõ chi phí với chủ nuôi trước khi điều trị.",
	},
	{
		q: "Gửi chó mèo dịp Tết cần điều kiện gì?",
		a: "Sổ tiêm còn hạn, đã phòng ve, không mắc bệnh dễ lây như nấm, ve rận và sức khỏe bình thường trước ngày gửi. Số chỗ có hạn nên gọi giữ chỗ sớm.",
	},
	{
		q: "Ưu đãi tắm 29.000đ áp dụng ở đâu?",
		a: "Tại các chi nhánh PetHealth ở Hà Nội và TP.HCM, khi đổi 100 GrabXu trên ứng dụng Grab. Ưu đãi có hiệu lực đến 30/10/2027, số lượng voucher có hạn.",
	},
];
