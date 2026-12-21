const CHAMPS=[
  {n:"Xayah",g:73,wr:74.0,kda:5.3},{n:"Varus",g:70,wr:74.3,kda:5.1},{n:"Jhin",g:69,wr:56.5,kda:6.3},
  {n:"Aphelios",g:65,wr:63.1,kda:4.7},{n:"Lucian",g:64,wr:73.4,kda:4.2},{n:"Kalista",g:48,wr:64.6,kda:3.9},
  {n:"Caitlyn",g:47,wr:76.6,kda:5.5},{n:"Ashe",g:44,wr:63.6,kda:3.7},{n:"Jinx",g:44,wr:70.5,kda:5.9},{n:"Senna",g:42,wr:76.2,kda:6.2}
];
const CNAME={MissFortune:"Miss Fortune",KogMaw:"Kog'Maw"};
const SKINS=[
  {id:"MissFortune",num:69,name:"MVP T1 Miss Fortune",when:"Finals MVP Worlds 2025"},
  {id:"Yunara",num:10,name:"T1 Yunara",when:"Worlds 2025"},
  {id:"Varus",num:69,name:"T1 Varus",when:"Worlds 2024"},
  {id:"Jinx",num:62,name:"T1 Jinx",when:"Worlds 2023"}
];
/* mỗi ván: [tướng, "W"/"L", "K/D/A", DPM] theo thứ tự ván 1 → ván cuối */
const EVENTS=[
  {name:"Worlds 2026",date:"23/10 – 31/10",res:["out","2–3 · TOP 9–11"],note:"Dừng ở Swiss Stage. BLG vô địch sau khi thắng Gen.G 3–1 ở chung kết.",series:[
    {d:"31/10",r:"Swiss · Vòng 5",o:"Bilibili Gaming",s:"0–2",w:0,g:[["Corki","L","7/2/8",696],["Caitlyn","L","2/2/1",331]]},
    {d:"30/10",r:"Swiss · Vòng 4",o:"G2 Esports",s:"2–0",w:1,g:[["Corki","W","1/2/13",720],["Lucian","W","10/1/3",735]]},
    {d:"25/10",r:"Swiss · Vòng 3",o:"Invictus Gaming",s:"0–1",w:0,g:[["Kalista","L","0/6/2",458]]},
    {d:"24/10",r:"Swiss · Vòng 2",o:"Gen.G",s:"0–1",w:0,g:[["Jhin","L","1/1/2",452]]},
    {d:"23/10",r:"Swiss · Vòng 1",o:"Top Esports",s:"1–0",w:1,g:[["Jhin","W","4/0/13",834]]}]},
  {name:"LCK 2026 Playoffs",date:"02/09 – 13/09",res:["mid","Á QUÂN"],note:"Thua Gen.G 1–3 ở chung kết. Guma vào All-Pro 3rd Team.",series:[
    {d:"13/09",r:"Chung kết",o:"Gen.G",s:"1–3",w:0,g:[["Caitlyn","W","2/4/7",664],["Yunara","L","1/4/1",474],["Ashe","L","0/4/4",337],["Jhin","L","1/1/1",441]]},
    {d:"12/09",r:"Playoffs",o:"T1",s:"3–1",w:1,g:[["Jhin","W","9/1/2",743],["Caitlyn","W","8/1/2",970],["Ashe","L","2/6/13",548],["Xayah","W","4/0/6",625]]},
    {d:"05/09",r:"Playoffs",o:"Gen.G",s:"1–3",w:0,g:[["Lucian","W","3/5/11",1087],["Caitlyn","L","8/5/8",841],["Ziggs","L","0/6/6",739],["Kalista","L","6/4/4",448]]},
    {d:"02/09",r:"Playoffs",o:"T1",s:"3–2",w:1,g:[["Ashe","L","4/5/6",742],["Yunara","L","3/8/3",921],["MissFortune","W","5/3/6",579],["Varus","W","6/1/14",990],["Caitlyn","W","6/2/11",853]]}]},
  {name:"Asian Games 2026",date:"09/2026",res:["win","HCV"],note:"Thi đấu cho đội tuyển Hàn Quốc tại Aichi-Nagoya.",series:[]},
  {name:"Esports World Cup 2026",date:"15/07 – 17/07",res:["out","TỨ KẾT"],note:"Guma: “Đáng tiếc, nhưng đây là dịp xem trước phong độ các đội có thể gặp ở Worlds.”",series:[
    {d:"17/07",r:"Tứ kết",o:"T1",s:"0–2",w:0,g:[["Caitlyn","L","2/7/0",400],["Jhin","L","5/3/2",858]]},
    {d:"16/07",r:"",o:"JD Gaming",s:"1–0",w:1,g:[["Ziggs","W","2/5/10",668]]},
    {d:"15/07",r:"",o:"Los Grandes",s:"1–0",w:1,g:[["Seraphine","W","7/0/13",840]]}]},
  {name:"MSI 2026",date:"03/07 – 12/07",res:["win","VÔ ĐỊCH"],note:"Danh hiệu MSI đầu tiên của HLE, tại Daejeon. Zeus nhận Finals MVP.",series:[
    {d:"12/07",r:"Chung kết tổng",o:"Bilibili Gaming",s:"3–2",w:1,g:[["Caitlyn","W","7/4/9",1220],["Ziggs","L","6/3/4",1053],["Xayah","L","5/2/1",713],["Ashe","W","4/4/10",530],["Yunara","W","4/6/12",831]]},
    {d:"11/07",r:"Chung kết nhánh thua",o:"LYON",s:"3–2",w:1,g:[["Ziggs","W","7/3/11",926],["MissFortune","L","6/4/1",612],["KogMaw","L","1/7/4",575],["Caitlyn","W","4/0/7",658],["Kalista","W","5/1/11",848]]},
    {d:"09/07",r:"Chung kết nhánh thắng",o:"Bilibili Gaming",s:"1–3",w:0,g:[["Ziggs","L","1/5/0",511],["Jhin","L","2/3/1",428],["Lucian","W","1/2/3",473],["Varus","L","4/4/3",852]]},
    {d:"05/07",r:"Nhánh thắng · Vòng 2",o:"G2 Esports",s:"3–0",w:1,g:[["Ziggs","W","4/5/14",1140],["Lucian","W","11/1/10",1119],["Caitlyn","W","10/2/11",1261]]},
    {d:"03/07",r:"Nhánh thắng · Vòng 1",o:"Team Secret Whales",s:"3–0",w:1,g:[["Ziggs","W","3/0/4",1023],["Mel","W","3/2/6",681],["MissFortune","W","4/4/6",652]]}]},
  {name:"Gia nhập Hanwha Life Esports",date:"23/11/2025",res:["new","CHUYỂN ĐỘI"],note:"T1 chia tay ngày 17/11/2025; 6 ngày sau HLE công bố hợp đồng mùa 2026.",series:[]}
];
const PENTAS=[
  {n:4,date:"12/12/2025",ev:"KeSPA Cup 2025",team:"HLE",vs:"Dplus KIA",champ:"Varus",kda:"12/3/2",res:"Thắng",dur:"36:08",note:"Pentakill đầu tiên trong màu áo HLE."},
  {n:3,date:"08/02/2023",ev:"LCK Mùa Xuân 2023",team:"T1",vs:"BRION",champ:"Zeri",kda:"12/2/4",res:"Thắng",dur:"32:09",note:"Lần thứ hai với Zeri."},
  {n:2,date:"27/07/2022",ev:"LCK Mùa Hè 2022",team:"T1",vs:"KT Rolster",champ:"Zeri",kda:"6/1/4",res:"Thắng",dur:"32:10",note:"Chốt hạ trận \"Telecom War\"."},
  {n:1,date:"15/01/2021",ev:"LCK Mùa Xuân 2021",team:"T1",vs:"DWG KIA",champ:"Aphelios",kda:"7/0/3",res:"Thắng",dur:"",note:"Pentakill chuyên nghiệp đầu tiên."}
];
const YEARS=[
  {y:2018,team:"KeG Seoul",c:"keg",role:"Nghiệp dư",roster:null,items:["Thắng HLE 2–1 tại KeSPA Cup 2018","HCV IeSF World Championship cùng đội tuyển Hàn Quốc","Tháng 12 vào T1 làm thực tập sinh"]},
  {y:2019,team:"T1",c:"t1",role:"Thực tập sinh",roster:null,items:["Tập luyện với tên \"Catan\"","Lên đội chính ngày 26/11/2019"]},
  {y:2020,team:"T1",c:"t1",role:"Debut chuyên nghiệp",roster:["Canna","Ellim","Faker","Gumayusi","Effort"],items:["Debut 08/09/2020 ở Vòng loại khu vực LCK, thắng Afreeca Freecs 3–1","Ván đầu tiên: Caitlyn 9/0/8","Thua Gen.G 0–3 ngày hôm sau, T1 lỡ Worlds 2020"]},
  {y:2021,team:"T1",c:"t1",role:"Xạ thủ chính",roster:["Canna","Oner","Faker","Gumayusi","Keria"],items:["Bán kết Worlds 2021","Pentakill đầu tiên: Aphelios vs DWG KIA"]},
  {y:2022,team:"T1",c:"t1",role:"Xạ thủ chính",roster:["Zeus","Oner","Faker","Gumayusi","Keria"],items:["Vô địch LCK Mùa Xuân, mùa giải hoàn hảo 18–0","Á quân MSI và Worlds","All-Pro 1st Team, Gold King","Kỷ lục 219 mạng trong một mùa LCK","Pentakill Zeri vs KT Rolster"]},
  {y:2023,team:"T1",c:"t1",role:"Xạ thủ chính",roster:["Zeus","Oner","Faker","Gumayusi","Keria"],items:["Vô địch Worlds (3–0 WBG)","LCK Bot of the Year","All-Pro 1st Team Mùa Xuân, Gold King","Pentakill Zeri vs BRION"]},
  {y:2024,team:"T1",c:"t1",role:"Xạ thủ chính",roster:["Zeus","Oner","Faker","Gumayusi","Keria"],items:["Vô địch Worlds (3–2 BLG)","Vô địch Esports World Cup","LCK Bot of the Year, All-Pro 3rd Team"]},
  {y:2025,team:"T1",c:"t1",role:"Xạ thủ chính",roster:["Doran","Oner","Faker","Gumayusi","Keria"],items:["Vô địch Worlds (3–2 KT), Finals MVP","LCK Bot of the Year, All-Pro 3rd Team","Rời T1 ngày 17/11, gia nhập HLE ngày 23/11","Pentakill Varus vs Dplus KIA (KeSPA Cup, cùng HLE)"]},
  {y:2026,team:"Hanwha Life Esports",c:"hle",role:"Xạ thủ chính",roster:["Zeus","Kanavi","Zeka","Gumayusi","Delight"],items:["Vô địch MSI (3–2 BLG)","HCV Asian Games","Á quân LCK, All-Pro 3rd Team","Giải Nhân khí High1 Esports Awards","Tứ kết EWC, Swiss Stage Worlds (2–3)"]}
];
/* Tổng hợp năm 2026 của @gumano.gacha (Threads), đã đối chiếu số mạng với gol.gg */
const Y26={
  tiles:[["158","Ván"],["694","Mạng"],["21","Tướng"],["19","Solo kill"],["22","Mục tiêu \"smite\""],["20","Ván KDA hoàn hảo"]],
  facts:[["DPM cao nhất","1672 · Ziggs"],["Chơi nhiều nhất","Jhin"],["Điểm POM LCK","100"],["POM LCK Cup","1"]],
  ev:[
    ["Worlds","Top 9",7,"25/14/42",5,""],
    ["Asian Games","HCV",8,"49/14/48",5,""],
    ["LCK Playoffs","Á quân",17,"68/60/105",7,"Rồng Nước"],
    ["LCK Vòng 4","Top 2",9,"27/23/61",7,"Rồng Đất"],
    ["LCK Vòng 3","Top 2",12,"50/33/64",9,"Rồng Đất, Baron, Rồng Gió, Sâu Hư Không"],
    ["EWC","Top 8",4,"16/15/25",4,"Rồng Đất, Rồng Gió"],
    ["MSI","Vô địch",20,"92/62/128",12,"Rồng Hoá Kỹ, Rồng Hextech"],
    ["Road to MSI","Hạt giống 1",4,"20/9/21",4,""],
    ["Road to EWC","Hạt giống 1",12,"52/43/111",8,"Rồng Hoá Kỹ, Rồng Hextech"],
    ["LCK Vòng 2","Top 1",23,"115/75/156",12,"Sứ Giả Khe Nứt, Rồng Hextech, Baron"],
    ["LCK Vòng 1","Top 1",20,"80/47/171",11,"Rồng Nước, Rồng Đất, Baron"],
    ["LCK Cup","Top 10",14,"61/45/78",8,"2 Baron, Rồng Hoá Kỹ, Rồng Lửa"],
    ["KeSPA Cup","",8,"39/35/82",5,""]
  ]};

const DEBUT={date:"08/09/2020",ev:"Vòng loại khu vực LCK 2020",vs:"Afreeca Freecs",s:"3–1",
  g:[["Caitlyn","W","9/0/8",592],["Draven","L","3/4/3",332],["Jhin","W","8/1/11",439],["Jhin","W","4/1/6",394]],
  facts:[
    "T1 buộc phải thắng để giữ hy vọng dự Worlds. Guma được tung vào thay Teddy, Ellim thay Cuzz, Faker trở lại đội hình.",
    "Ván đầu tiên trong sự nghiệp: Caitlyn 9/0/8, không chết lần nào, có double kill từ sớm.",
    "Ván 3: Jhin dùng Curtain Call hỗ trợ Ellim lấy double kill.",
    "Ván 4: Canna (Mordekaiser) quadra kill khép lại loạt trận.",
    "Ngày hôm sau (09/09) T1 thua Gen.G 0–3 và lỡ Worlds 2020."
  ],
  lineup:["Canna","Ellim","Faker","Gumayusi","Effort"]};
