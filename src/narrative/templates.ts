export const TEMPLATES: Record<string, string[]> = {
  'game-start': [
    'Đêm buông xuống ngôi làng nhỏ. Không ai biết rằng, ngay giữa những gương mặt quen thuộc, bóng dáng của loài Sói đang ẩn mình chờ đợi.',
    'Câu chuyện bắt đầu vào một đêm tối trời, khi cả làng còn chưa biết rằng kẻ thù đang ở ngay bên cạnh mình.',
    'Ngôi làng nhỏ vốn yên bình, cho đến cái đêm người ta bắt đầu nghi ngờ có Sói đội lốt người sống lẫn trong cộng đồng.',
    'Không ai muốn tin, nhưng tin đồn về bầy Sói đội lốt người đã lan khắp làng ngay trước đêm đầu tiên.',
  ],
  'night-start': [
    'Đêm thứ {n} buông xuống, cả làng chìm vào giấc ngủ nặng nề.',
    'Bóng tối của đêm thứ {n} bao trùm lấy ngôi làng.',
    'Đêm thứ {n} lại về, gió lạnh thổi qua từng mái nhà.',
    'Ánh trăng đêm thứ {n} treo lơ lửng trên bầu trời, phủ một màu bạc lạnh lẽo xuống làng.',
    'Tiếng côn trùng rả rích báo hiệu đêm thứ {n} đã bắt đầu.',
  ],
  'day-start': [
    'Bình minh của ngày thứ {n} lên, dân làng lục tục kéo ra quảng trường.',
    'Ngày thứ {n} bắt đầu trong không khí nặng nề, ai cũng dò xét lẫn nhau.',
    'Ánh nắng ngày thứ {n} chiếu xuống, nhưng không xua tan được nỗi sợ hãi trong lòng dân làng.',
    'Cả làng tụ họp vào sáng ngày thứ {n}, bàn tán xôn xao về những gì đã xảy ra trong đêm.',
  ],
  'no-death-night': [
    'Một đêm yên bình hiếm hoi trôi qua — không ai phải bỏ mạng.',
    'Kỳ lạ thay, đêm nay không có tiếng động nào đáng sợ. Cả làng vẫn nguyên vẹn khi bình minh lên.',
    'Không một bóng người nào gục ngã đêm nay, nhưng sự im lặng ấy lại khiến ai cũng bất an.',
    'Đêm trôi qua êm đềm đến lạ, như thể cả bầy Sói cũng đang nín thở chờ đợi.',
  ],
  'convert-cursed': [
    '{a} bị Sói cắn trúng, nhưng thay vì gục ngã, {a} đã âm thầm hoá thành một con Sói.',
    'Vết cắn không hề giết chết {a} — thay vào đó, bóng tối đã biến {a} thành đồng loại của chính kẻ tấn công mình.',
    'Không ai hay biết, nhưng {a} đêm nay đã bí mật gia nhập phe Sói sau vết cắn định mệnh.',
  ],
  'convert-alpha': [
    'Sói Chúa đã dùng quyền năng của mình: thay vì giết, {a} đã bị biến thành Sói ngay trong đêm.',
    '{a} không hề hay biết mình vừa bị Sói Chúa biến thành đồng loại của bầy Sói.',
    'Một quyết định lạnh lùng từ Sói Chúa đã khiến {a} trở thành kẻ thù mới của cả làng, dù chẳng ai hay.',
  ],
  'cupid-pair': [
    '{a} và {b} bất ngờ được Cupid se duyên trong đêm đầu tiên, một sợi dây định mệnh ràng buộc hai trái tim từ đây.',
    'Mũi tên của Cupid đã bắn trúng {a} và {b}, gắn kết số phận của hai người mãi mãi.',
    'Không ai ngờ {a} và {b} lại trở thành một cặp đôi định mệnh ngay từ đêm đầu tiên.',
  ],
  'death-wolf': [
    'Sáng hôm sau, người ta bàng hoàng phát hiện {a} đã không qua khỏi — dấu răng nanh còn in hằn.',
    '{a} đã bị bầy Sói xé xác ngay trong bóng tối của đêm qua.',
    'Tiếng gào rú vang lên trong đêm, và khi trời sáng, {a} đã vĩnh viễn ra đi.',
    'Máu đã đổ ngay trước cửa nhà {a} — bầy Sói đã chọn xong con mồi của mình.',
    'Không kịp kêu cứu, {a} đã trở thành bữa ăn đêm của bầy Sói khát máu.',
  ],
  'death-poison': [
    '{a} trút hơi thở cuối cùng vì trúng phải độc dược bí ẩn.',
    'Không ai ngờ rằng {a} lại là nạn nhân của một liều thuốc độc chết người trong đêm qua.',
    'Một bàn tay vô hình đã đầu độc {a} ngay trong giấc ngủ, không để lại dấu vết nào khác ngoài cái chết.',
  ],
  'death-heartbreak': [
    'Không chịu nổi nỗi đau mất người thương, {a} đã trút hơi thở cuối cùng ngay sau đó.',
    'Trái tim tan vỡ, {a} đã chết theo người mình yêu, đúng như lời nguyền của Cupid.',
    'Số phận đã trói buộc hai người vào cùng một cái kết — {a} không thể sống thiếu người mình yêu thương.',
  ],
  'death-hunterRevenge': [
    'Trước khi nhắm mắt, một tiếng súng vang lên xé toạc màn đêm — {a} đã bị bắn hạ.',
    'Không cam lòng ra đi một mình, phát súng cuối cùng đã đoạt mạng {a}.',
    'Trong giây phút hấp hối, một viên đạn được bắn ra và {a} đã ngã xuống theo.',
  ],
  'death-whiteWolf': [
    '{a} đã bị chính đồng loại của mình phản bội và ám sát trong bóng tối.',
    'Một nhát cắn lạnh lùng từ chính phe mình đã kết liễu {a}.',
    'Không ai ngờ mối nguy hiểm lớn nhất của {a} lại đến từ chính đồng đội — và cái kết đã đến trong im lặng.',
  ],
  'death-lynch': [
    'Cả làng đồng lòng chỉ tay, và {a} đã bị treo cổ giữa quảng trường trong tiếng la ó của đám đông.',
    'Sau một hồi tranh luận nảy lửa, dân làng quyết định treo cổ {a}.',
    'Lá phiếu của cả làng đã định đoạt số phận {a} — không có đường lùi nào khác.',
    '{a} bị đám đông áp giải ra quảng trường và treo cổ giữa tiếng hò reo phẫn nộ.',
  ],
  'death-delayedWolf': [
    'Vết cắn từ đêm trước cuối cùng cũng cướp đi mạng sống của {a}, dù đã cố gắng gượng thêm một ngày.',
    '{a} đã gắng gượng qua một ngày, nhưng vết thương từ nanh Sói đêm trước quá nặng, không thể qua khỏi.',
    'Tưởng đã thoát chết, nhưng vết thương âm ỉ cuối cùng cũng quật ngã {a}.',
  ],
  'death-caught': [
    '{a} lén nhìn trộm bầy Sói trong đêm tối, và cái giá phải trả là mạng sống — bị phát hiện và giết ngay tại chỗ.',
    'Một tiếng động nhỏ đã tố cáo {a} — bầy Sói phát hiện ra và ra tay ngay lập tức.',
    'Quá tò mò, {a} đã trả giá bằng chính mạng sống của mình khi bị bầy Sói bắt gặp.',
  ],
  'death-custom': ['{a} đã không còn nữa, để lại bao nghi vấn phía sau.'],
  'lynch-none': [
    'Dân làng tranh cãi không hồi kết, cuối cùng không ai bị treo cổ hôm nay.',
    'Lá phiếu chia rẽ khắp nơi — không có ai phải trả giá trong ngày hôm nay.',
    'Không đủ bằng chứng để buộc tội ai, cả làng đành giải tán trong nghi ngờ.',
    'Cuộc họp làng kết thúc mà không ai bị kết án — nỗi nghi kỵ vẫn còn đó cho ngày mai.',
  ],
  'wolf-sealed': [
    'Kỳ lạ thay, đêm nay bầy Sói im lìm không động tĩnh — dường như có điều gì đó đã ngăn cản chúng ra tay.',
    'Một thế lực vô hình đã khiến bầy Sói phải co mình lại, không dám ra tay đêm nay.',
    'Bầy Sói gầm gừ trong bóng tối nhưng không thể tiến thêm một bước — có điều gì đó đang trói buộc chúng.',
  ],
}
