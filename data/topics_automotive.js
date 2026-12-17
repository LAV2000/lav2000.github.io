// ============================================================================
// DATA MODULE 3: AUTOMOTIVE (CAN/CAN-FD, AUTOSAR, SOME/IP, UDS, ISO 26262)
// ============================================================================
window.TOPICS_AUTOMOTIVE = [
  {
    id: "auto-can-fd-socketcan",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Senior",
    readTime: "4 phút",
    title: "CAN / CAN-FD Frame, Bus Arbitration & Linux SocketCAN",
    subtitle: "Non-destructive bitwise arbitration, Error States (TEC/REC), CAN-FD BRS & SocketCAN",
    tldr: "CAN không có địa chỉ node mà định danh theo **Message ID** — ID càng nhỏ thì độ ưu tiên càng cao (bit 0 Dominant thắng bit 1 Recessive). CAN-FD nâng payload từ 8 bytes lên 64 bytes và cho phép tăng tốc độ bit ở pha Data (BRS) lên 5–8 Mbps.",
    diagram: `
      <svg viewBox="0 0 640 195" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="195" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">CAN / CAN-FD DATA FRAME ANATOMY</text>

        <!-- Frame segments -->
        <rect x="20" y="42" width="38" height="44" rx="6" fill="#18181B"/>
        <text x="39" y="61" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF">SOF</text>
        <text x="39" y="75" text-anchor="middle" font-size="7.5" fill="#A1A1AA">1b (0)</text>

        <rect x="62" y="42" width="118" height="44" rx="6" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="121" y="60" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">Arbitration ID</text>
        <text x="121" y="74" text-anchor="middle" font-size="7.5" fill="#047857">11b (Std) / 29b (Ext)</text>

        <rect x="184" y="42" width="84" height="44" rx="6" fill="#EFF6FF" stroke="#60A5FA"/>
        <text x="226" y="60" text-anchor="middle" font-size="9" font-weight="800" fill="#1E40AF">Control / DLC</text>
        <text x="226" y="74" text-anchor="middle" font-size="7.5" fill="#2563EB">FDF | BRS | ESI</text>

        <rect x="272" y="42" width="174" height="44" rx="6" fill="#18181B"/>
        <text x="359" y="60" text-anchor="middle" font-size="9.5" font-weight="800" fill="#34D399">DATA PAYLOAD</text>
        <text x="359" y="74" text-anchor="middle" font-size="7.5" fill="#E4E4E7">0–8B (CAN) / 0–64B (CAN-FD @ 5Mbps)</text>

        <rect x="450" y="42" width="66" height="44" rx="6" fill="#FEF3C7" stroke="#F59E0B"/>
        <text x="483" y="60" text-anchor="middle" font-size="9" font-weight="800" fill="#92400E">CRC</text>
        <text x="483" y="74" text-anchor="middle" font-size="7.5" fill="#B45309">15/17/21b</text>

        <rect x="520" y="42" width="46" height="44" rx="6" fill="#F4F4F5" stroke="#D4D4D8"/>
        <text x="543" y="60" text-anchor="middle" font-size="9" font-weight="800" fill="#18181B">ACK</text>
        <text x="543" y="74" text-anchor="middle" font-size="7.5" fill="#71717A">2b</text>

        <rect x="570" y="42" width="50" height="44" rx="6" fill="#18181B"/>
        <text x="595" y="60" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF">EOF</text>
        <text x="595" y="74" text-anchor="middle" font-size="7.5" fill="#A1A1AA">7b (1)</text>

        <!-- Error State Machine -->
        <text x="22" y="112" font-size="10" font-weight="800" fill="#18181B">CAN NODE ERROR STATE MACHINE</text>
        <rect x="20" y="122" width="168" height="54" rx="10" fill="#ECFDF5" stroke="#10B981"/>
        <text x="32" y="140" font-size="9.5" font-weight="800" fill="#065F46">Error Active (Normal)</text>
        <text x="32" y="154" font-size="8" fill="#047857">TEC &lt; 128 &amp; REC &lt; 128</text>
        <text x="32" y="166" font-size="8" fill="#047857">Gửi Active Error Flag (6 bit 0)</text>

        <path d="M 188 149 L 222 149" stroke="#D97706" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <text x="205" y="142" text-anchor="middle" font-size="7.5" font-weight="700" fill="#D97706">&gt;127</text>

        <rect x="226" y="122" width="176" height="54" rx="10" fill="#FEF3C7" stroke="#F59E0B"/>
        <text x="238" y="140" font-size="9.5" font-weight="800" fill="#92400E">Error Passive</text>
        <text x="238" y="154" font-size="8" fill="#B45309">TEC or REC ≥ 128</text>
        <text x="238" y="166" font-size="8" fill="#B45309">Chỉ gửi Passive Flag (6 bit 1)</text>

        <path d="M 402 149 L 436 149" stroke="#DC2626" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <text x="419" y="142" text-anchor="middle" font-size="7.5" font-weight="700" fill="#DC2626">&gt;255</text>

        <rect x="440" y="122" width="180" height="54" rx="10" fill="#FEF2F2" stroke="#EF4444"/>
        <text x="452" y="140" font-size="9.5" font-weight="800" fill="#991B1B">Bus-Off (Ngắt khỏi Bus)</text>
        <text x="452" y="154" font-size="8" fill="#B91C1C">TEC &gt; 255 → Không phát TX</text>
        <text x="452" y="166" font-size="8" fill="#B91C1C">Recovery: 128 × 11 recessive bits</text>
      </svg>
    `,
    sections: [
      {
        title: "Nguyên lý vật lý (CAN_H / CAN_L) & Cơ chế Arbitration không phá hủy",
        body: "Bus CAN sử dụng tín hiệu vi sai 2 dây (**CAN_H** và **CAN_L**) chống nhiễu điện từ cực tốt trong môi trường động cơ/biến tần xe điện, với 2 điện trở đầu cuối **120 Ω** ở 2 đầu dây (đo song song khi tắt nguồn phải ~60 Ω).",
        points: [
          "**Dominant (bit `0`) vs Recessive (bit `1`)**: Khi chênh lệch áp `V(CAN_H) - V(CAN_L) ≈ 2V` là bit `0` (Dominant); khi `≈ 0V` là bit `1` (Recessive). Trên bus, bit `0` luôn đè thắng bit `1`.",
          "**Non-Destructive Bitwise Arbitration**: Khi 2 ECU cùng phát tại 1 thời điểm, mỗi ECU vừa gửi từng bit của **Arbitration ID** vừa đọc ngược lại bus. ECU nào phát `1` nhưng đọc thấy `0` lập tức biết có bản tin ưu tiên cao hơn → tự rút lui sang chế độ lắng nghe mà **không làm hỏng gói tin của người thắng**. Do đó **CAN ID càng nhỏ → Độ ưu tiên càng cao**."
        ]
      },
      {
        title: "CAN-FD (Flexible Data-Rate) nâng cấp những gì so với Classic CAN?",
        body: "Classic CAN bị nghẽn cổ chai ở mức 1 Mbps và 8 bytes payload. **CAN-FD** giải quyết triệt để mà vẫn giữ dây dẫn 2 lõi cũ:",
        points: [
          "**Payload tăng 8 lần (tối đa 64 bytes)**: Trường DLC 4-bit từ 9..15 được ánh xạ phi tuyến sang `12, 16, 20, 24, 32, 48, 64` bytes.",
          "**Dual Bitrate với bit BRS (Bit Rate Switch)**: Pha Arbitration vẫn chạy chậm (vd: 500 kbps) để đảm bảo tín hiệu kịp lan truyền toàn xe khi phân xử xung đột; ngay sau khi 1 ECU thắng quyền phát, bit `BRS=1` cho phép tăng tốc độ pha Data lên **2–5 Mbps (tối đa 8 Mbps)**.",
          "**CRC tăng cường**: Dùng CRC 17-bit (≤16B) hoặc 21-bit (>16B) kèm bộ đếm Stuff Bit để chống sót lỗi trên frame dài."
        ]
      },
      {
        title: "Máy trạng thái lỗi (TEC/REC) & Bus-Off Recovery",
        body: "Mỗi CAN Controller duy trì 2 bộ đếm phần cứng: **TEC (Transmit Error Counter)** và **REC (Receive Error Counter)**. Khi phát hiện lỗi (Bit Error, Stuff Error, CRC Error, ACK Error), TEC tăng `+8` (gửi thành công giảm `-1`): **Error Active** (`< 128`) → **Error Passive** (`≥ 128`) → **Bus-Off** (`> 255`: tự ngắt TX để không phá hỏng cả bus xe). Trên Linux SocketCAN luôn cấu hình `restart-ms 100` để tự phục hồi sau Bus-Off!"
      }
    ],
    markdown: `
## 1. ⚡ Nguyên Lý Vật Lý & Cơ Chế Phân Xử Xung Đột (Arbitration) Trên Bus CAN

Bus CAN sử dụng đường truyền vi sai 2 dây **\`CAN_H\`** và **\`CAN_L\`** giúp triệt tiêu nhiễu điện từ (EMI) cực mạnh trong khoang động cơ/biến tần xe điện. Hai đầu bus bắt buộc gắn **2 điện trở đầu cuối 120 Ω** (khi tắt nguồn đo giữa \`CAN_H\` và \`CAN_L\` phải đạt **~60 Ω** để tránh phản xạ sóng).

- **Dominant (Bit \`0\`) vs Recessive (Bit \`1\`)**: Khi \`V(CAN_H) - V(CAN_L) ≈ 2V\` là bit \`0\` (**Dominant**); khi \`≈ 0V\` là bit \`1\` (**Recessive**). Trên bus vật lý, bit \`0\` luôn đè thắng bit \`1\`.
- **Non-Destructive Bitwise Arbitration**: CAN không định danh theo địa chỉ ECU mà theo **Message ID**. Khi 2 ECU cùng truyền tại cùng 1 thời điểm, mỗi ECU vừa phát từng bit ID vừa đọc ngược lại bus. ECU nào phát \`1\` nhưng đọc thấy \`0\` lập tức tự rút lui sang chế độ lắng nghe mà **không làm hỏng frame của ECU thắng**. Do đó: **CAN ID càng nhỏ → Độ ưu tiên càng cao!**

---

## 2. 🚀 CAN-FD (Flexible Data-Rate) Khác Gì Classic CAN?

| Tiêu chí | Classic CAN (2.0B) | CAN-FD (ISO 11898-1:2015) |
| :--- | :--- | :--- |
| **Payload tối đa** | **8 bytes** | **64 bytes** (DLC 9..15 → 12, 16, 20, 24, 32, 48, 64B) |
| **Tốc độ truyền** | 1 tốc độ duy nhất (≤ 1 Mbps) | **Dual Bitrate (cờ BRS)**: Arbitration 500 kbps / **Data 2–5 Mbps (tối đa 8 Mbps)** |
| **Bảo vệ lỗi CRC** | 15-bit CRC | **17-bit (≤16B) hoặc 21-bit (>16B)** + Stuff Bit Count |
| **Tương thích chung bus** | Không hiểu CAN-FD (báo Error Frame!) | Node CAN-FD đọc được Classic CAN, nhưng Classic CAN không gắn chung bus CAN-FD |

---

## 3. 🛡️ Máy Trạng Thái Lỗi (TEC / REC) & Bus-Off Recovery

Mỗi bộ điều khiển CAN có 2 bộ đếm phần cứng: **TEC (Transmit Error Counter)** và **REC (Receive Error Counter)**. Khi phát hiện lỗi (Bit/Stuff/CRC/ACK Error), TEC tăng **+8** (truyền thành công giảm **-1**):
1. **Error Active** (\`TEC < 128\` & \`REC < 128\`): Hoạt động bình thường, gửi Active Error Flag (6 bit \`0\`).
2. **Error Passive** (\`TEC >= 128\` hoặc \`REC >= 128\`): Chỉ được gửi Passive Error Flag (6 bit \`1\`) để không phá rối các ECU khác.
3. **Bus-Off** (\`TEC > 255\`): Tự ngắt khỏi bus (không phát TX) để tránh 1 ECU hỏng làm tê liệt toàn xe. Để phục hồi phải chờ \`128 × 11\` bit recessive liên tiếp — trên Linux SocketCAN **bắt buộc cấu hình \`restart-ms 100\`**!
`,
    code: `# Cấu hình CAN-FD (500kbps arbitration / 2Mbps data) + restart-ms trên Linux
sudo ip link set can0 type can bitrate 500000 dbitrate 2000000 fd on restart-ms 100
sudo ip link set can0 up
candump can0 -tz -e           # Xem frame + error frames + timestamp

// C++ SocketCAN nhận CAN-FD frame kèm hardware filter
int sock = ::socket(PF_CAN, SOCK_RAW, CAN_RAW);
int enable_canfd = 1;
::setsockopt(sock, SOL_CAN_RAW, CAN_RAW_FD_FRAMES, &enable_canfd, sizeof(enable_canfd));

struct can_filter rfilter[1] = { { .can_id = 0x120, .can_mask = CAN_SFF_MASK } };
::setsockopt(sock, SOL_CAN_RAW, CAN_RAW_FILTER, &rfilter, sizeof(rfilter));`,
    pitfalls: [
      "Quên đặt `restart-ms 100` (hoặc cơ chế Bus-Off recovery trong app) khiến ECU sau khi bị nhiễu điện hoặc chập dây sẽ đứng im ở trạng thái **Bus-Off vĩnh viễn** cho tới khi reboot xe!",
      "Đừng quên **120 Ω termination resistor** ở 2 đầu bus CAN (đo giữa CAN_H và CAN_L khi tắt nguồn phải ~60 Ω). Thiếu điện trở đầu cuối gây phản xạ tín hiệu ở tốc độ cao (500kbps/2Mbps).",
      "Bit Stuffing: sau 5 bit liên tiếp giống nhau, CAN tự chèn 1 bit đảo để đồng bộ clock. Điều này làm độ dài frame thực tế thay đổi và ảnh hưởng tới tính toán worst-case bus load (luôn giữ bus load < 60–70%)."
    ]
  },
  {
    id: "auto-autosar-classic-adaptive",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Expert",
    readTime: "5 phút",
    title: "AUTOSAR Classic vs AUTOSAR Adaptive Architecture",
    subtitle: "MCU/OSEK/RTE/BSW vs POSIX Linux/QNX, ARA::COM, ARA::EXEC & Service-Oriented Architecture",
    tldr: "**Classic AUTOSAR** chạy trên MCU (C, static config, hard RTOS OSEK, giao tiếp signal-based qua CAN/LIN, ASIL-D). **Adaptive AUTOSAR** chạy trên High-Performance SoC (Modern C++14/17, POSIX OS như Embedded Linux/QNX, dynamic service discovery SOME/IP, OTA dễ dàng, cho ADAS/IVI/Central Gateway).",
    diagram: `
      <svg viewBox="0 0 640 215" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="215" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>

        <!-- Left: Classic -->
        <text x="24" y="25" font-size="10.5" font-weight="800" fill="#18181B">AUTOSAR CLASSIC (MCU / C / Hard RT)</text>
        <rect x="24" y="36" width="276" height="32" rx="8" fill="#18181B"/>
        <text x="162" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Application Layer (SWC 1, SWC 2...)</text>

        <rect x="24" y="74" width="276" height="26" rx="6" fill="#FEF3C7" stroke="#F59E0B"/>
        <text x="162" y="91" text-anchor="middle" font-size="9" font-weight="800" fill="#92400E">RTE (Runtime Environment - Generated C)</text>

        <rect x="24" y="106" width="276" height="44" rx="8" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="162" y="123" text-anchor="middle" font-size="9" font-weight="800" fill="#18181B">BSW: Services | ECU Abstraction | MCAL</text>
        <text x="162" y="139" text-anchor="middle" font-size="8" fill="#71717A">Com, DCM, DEM, OS (OSEK), CanIf, CanDrv</text>

        <rect x="24" y="156" width="276" height="26" rx="6" fill="#E4E4E7"/>
        <text x="162" y="173" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3F3F46">Microcontroller (Infineon Aurix, STM32, S32K)</text>

        <!-- Divider -->
        <line x1="320" y1="18" x2="320" y2="185" stroke="#D4D4D8" stroke-dasharray="4 4"/>

        <!-- Right: Adaptive -->
        <text x="340" y="25" font-size="10.5" font-weight="800" fill="#065F46">AUTOSAR ADAPTIVE (SoC / C++ / POSIX)</text>
        <rect x="340" y="36" width="276" height="32" rx="8" fill="#059669"/>
        <text x="478" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Adaptive Applications (C++ Processes)</text>

        <rect x="340" y="74" width="276" height="26" rx="6" fill="#ECFDF5" stroke="#10B981"/>
        <text x="478" y="91" text-anchor="middle" font-size="9" font-weight="800" fill="#065F46">ARA (AUTOSAR Runtime for Adaptive)</text>

        <rect x="340" y="106" width="276" height="44" rx="8" fill="#18181B"/>
        <text x="478" y="123" text-anchor="middle" font-size="8.5" font-weight="700" fill="#34D399">ara::com (SOME/IP/DDS) | ara::exec | ara::diag</text>
        <text x="478" y="139" text-anchor="middle" font-size="8" fill="#D4D4D8">ara::per | ara::log (DLT) | ara::phm | ara::crypto</text>

        <rect x="340" y="156" width="276" height="26" rx="6" fill="#E4E4E7"/>
        <text x="478" y="173" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3F3F46">POSIX OS (Embedded Linux / QNX) + Multi-Core SoC</text>

        <text x="24" y="202" font-size="9" font-weight="700" fill="#52525B">🔑 Xu hướng hiện đại (SDV): Zone Controller dùng Classic (điều khiển tải/cảm biến) ↔ Central HPC chạy Adaptive Linux/QNX!</text>
      </svg>
    `,
    sections: [
      {
        title: "AUTOSAR Classic: Kiến trúc phân tầng tĩnh cho MCU & Hard Real-Time",
        body: "AUTOSAR Classic ra đời để tách phần mềm ứng dụng (SWC) khỏi phần cứng vi điều khiển (MCU) thông qua 3 tầng chặt chẽ, tất cả được sinh code C tĩnh từ file **ARXML** lúc biên dịch:",
        points: [
          "**Application Layer (SWC — Software Components)**: Chứa logic điều khiển (phanh, động cơ, BMS, cửa xe), giao tiếp qua Port (Sender-Receiver hoặc Client-Server) hoàn toàn không biết phần cứng bên dưới.",
          "**RTE (Runtime Environment)**: Lớp keo trung gian được tool sinh tự động — định tuyến tín hiệu giữa các SWC trên cùng ECU hoặc gọi xuống BSW nếu cần gửi qua mạng CAN/LIN.",
          "**BSW (Basic Software)**: Gồm 3 lớp nhỏ — *Services Layer* (OSEK OS, Com, DCM/DEM Diagnostics, NvM), *ECU Abstraction* (CanIf, MemIf), và *MCAL* (Microcontroller Abstraction Layer: CanDrv, SpiDrv, AdcDrv chạm trực tiếp thanh ghi MCU)."
        ]
      },
      {
        title: "AUTOSAR Adaptive: Service-Oriented Architecture (SOA) cho SoC & SDV",
        body: "Xe tự lái (ADAS), Buồng lái số (Cockpit) và Software-Defined Vehicle (SDV) cần AI, Camera, Ethernet tốc độ cao và cập nhật OTA từng ứng dụng độc lập — điều mà Classic tĩnh không làm được:",
        points: [
          "**Nền tảng**: Chạy trên **POSIX OS (Embedded Linux / QNX)** với **Modern C++14/17**; mỗi Adaptive Application là 1 **Process độc lập có MMU bảo vệ**.",
          "**Các Functional Cluster cốt lõi của ARA**: **`ara::com`** (giao tiếp SOA qua SOME/IP hoặc DDS), **`ara::exec`** (quản lý vòng đời app, Machine States & Function Groups — tương tự systemd cho xe), **`ara::phm`** (Platform Health Management: Alive/Deadline/Logical Supervision + Watchdog), **`ara::diag`** (UDS/DoIP), **`ara::per`** (Persistency), **`ara::log`** (DLT logging)."
        ]
      }
    ],
    markdown: `
## 1. 🏛️ So Sánh Chuyên Sâu: AUTOSAR Classic vs AUTOSAR Adaptive

Xe hơi hiện đại theo kiến trúc **SDV (Software-Defined Vehicle)** không bỏ Classic để chuyển sang Adaptive, mà **kết hợp cả hai**: các **Zone Controller / Actuator ECU** chạy Classic để điều khiển cứng, còn **Central HPC (ADAS / Cockpit / Gateway)** chạy Adaptive!

| Tiêu chí | AUTOSAR Classic | AUTOSAR Adaptive |
| :--- | :--- | :--- |
| **Phần cứng mục tiêu** | MCU (Aurix TC3xx, S32K, RH850) | Multi-Core High-Performance SoC (Snapdragon, R-Car, Orin) |
| **Hệ điều hành** | OSEK / VDX RTOS (Hard Real-Time µs) | **POSIX OS (Embedded Linux / QNX Neutrino)** |
| **Ngôn ngữ & Cấu hình** | C thuần, **Static Config lúc biên dịch** (ARXML → C) | **Modern C++14/17**, Dynamic Discovery & OTA từng App |
| **Mô hình giao tiếp** | **Signal-based** (CAN, LIN, FlexRay) | **Service-Oriented (SOA)** qua SOME/IP hoặc DDS |
| **Bảo vệ bộ nhớ** | MPU (Memory Protection Unit) | **MMU** (mỗi Adaptive App là 1 Process cách ly hoàn toàn) |
| **Mức an toàn tối đa** | Lên tới **ASIL-D** (Phanh, Lái, Túi khí) | Thường QM – ASIL-B (ASIL-D cần Safety OS / QNX / Monitor) |

---

## 2. 🧩 Các Tầng Cốt Lõi Của Classic & Functional Clusters Của Adaptive

### Trong AUTOSAR Classic:
- **SWC (Software Component)**: Chứa logic ứng dụng, giao tiếp qua Port (Sender-Receiver / Client-Server) độc lập phần cứng.
- **RTE (Runtime Environment)**: Lớp keo sinh tự động từ ARXML giúp kết nối SWC với nhau và với BSW.
- **BSW (Basic Software)**: Chia 3 lớp nhỏ: **Services** (OS, Com, DCM/DEM Diagnostics, NvM), **ECU Abstraction** (CanIf, MemIf), và **MCAL** (Driver chạm trực tiếp thanh ghi MCU).

### Trong AUTOSAR Adaptive (ARA — AUTOSAR Runtime for Adaptive):
- **\`ara::com\`**: Middleware giao tiếp dịch vụ (Proxy phía Client ↔ Skeleton phía Server) chạy trên SOME/IP hoặc DDS.
- **\`ara::exec\` (Execution Management)**: Khởi động/dừng các Adaptive App theo **Machine States** (\`Startup\`, \`Driving\`, \`Parking\`, \`OTA\`) và **Function Groups**.
- **\`ara::phm\` (Platform Health Management)**: Giám sát sức khỏe app theo 3 cơ chế (**Alive**, **Deadline**, **Logical Supervision**) và phối hợp Hardware Watchdog kích hoạt Recovery/Reset khi app treo.
`,
    code: `// Ví dụ mô phỏng luồng ara::com (Adaptive AUTOSAR) phía Client (Proxy)
auto handles = RadarServiceProxy::FindService(InstanceIdentifier("1"));
if (!handles.empty()) {
    RadarServiceProxy proxy(handles[0]);
    // 1. Subscribe Event (SOME/IP Pub/Sub)
    proxy.ObjectListEvent.SetReceiveHandler([&]() {
        proxy.ObjectListEvent.GetNewSamples([](auto samplePtr) {
            processRadarObjects(*samplePtr);
        });
    });
    proxy.ObjectListEvent.Subscribe(10);

    // 2. Gọi Method bất đồng bộ trả về ara::core::Future
    auto fut = proxy.CalibrateSensor(mode);
}`,
    pitfalls: [
      "Trong Adaptive AUTOSAR, các tiến trình (Adaptive Applications) chạy trong **virtual memory độc lập** (process isolation qua MMU) — nếu 1 app crash không kéo sập toàn ECU như trên Classic MCU.",
      "`ara::exec` (Execution Management) đóng vai trò gần như `systemd` chuyên biệt cho Automotive: quản lý Machine States (`Startup`, `Driving`, `Parking`, `OTA`), Function Groups và khởi động theo dependency graph.",
      "`ara::phm` (Platform Health Management) giám sát Alive Supervision, Deadline Supervision, và Logical Supervision — nếu app treo hoặc sai luồng thực thi, PHM sẽ trigger recovery hoặc để hardware Watchdog reset."
    ]
  },
  {
    id: "auto-someip-uds-doip",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Senior",
    readTime: "5 phút",
    title: "SOME/IP, Automotive Ethernet & Diagnostics (UDS / DoIP)",
    subtitle: "Service Discovery (SD), Method/Event/Field, vsomeip, UDS 0x10/0x22/0x27/0x34 & DoIP",
    tldr: "**SOME/IP** là giao thức RPC + Pub/Sub chuẩn trên Automotive Ethernet (UDP/TCP) với cơ chế **SOME/IP-SD** tự động tìm kiếm dịch vụ qua UDP Multicast. **UDS (ISO 14229)** là giao thức chẩn đoán & flash ECU (chạy trên CAN qua ISO-TP hoặc trên Ethernet qua **DoIP - ISO 13400**).",
    diagram: `
      <svg viewBox="0 0 640 200" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="200" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">SOME/IP SERVICE DISCOVERY &amp; COMMUNICATION FLOW</text>

        <!-- Server ECU -->
        <rect x="24" y="40" width="145" height="142" rx="12" fill="#18181B"/>
        <text x="96" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">Server ECU (ADAS)</text>
        <text x="96" y="75" text-anchor="middle" font-size="8" fill="#A1A1AA">Service ID: 0x1234</text>
        <rect x="36" y="90" width="121" height="24" rx="6" fill="#27272A"/>
        <text x="96" y="106" text-anchor="middle" font-size="8.5" fill="#34D399">OfferService (Multicast)</text>
        <rect x="36" y="120" width="121" height="24" rx="6" fill="#27272A"/>
        <text x="96" y="136" text-anchor="middle" font-size="8.5" fill="#60A5FA">Notify Event (UDP/TCP)</text>
        <rect x="36" y="150" width="121" height="22" rx="6" fill="#27272A"/>
        <text x="96" y="164" text-anchor="middle" font-size="8" fill="#FBBF24">Method Response</text>

        <!-- Client ECU -->
        <rect x="470" y="40" width="146" height="142" rx="12" fill="#FFFFFF" stroke="#D4D4D8" stroke-width="1.5"/>
        <text x="543" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#18181B">Client ECU (IVI/HMI)</text>
        <text x="543" y="75" text-anchor="middle" font-size="8" fill="#71717A">vsomeip / ara::com</text>
        <rect x="482" y="90" width="122" height="24" rx="6" fill="#F4F4F5"/>
        <text x="543" y="106" text-anchor="middle" font-size="8.5" fill="#18181B">FindService / Subscribe</text>
        <rect x="482" y="120" width="122" height="24" rx="6" fill="#ECFDF5"/>
        <text x="543" y="136" text-anchor="middle" font-size="8.5" fill="#065F46">Receive Event Sample</text>
        <rect x="482" y="150" width="122" height="22" rx="6" fill="#FEF3C7"/>
        <text x="543" y="164" text-anchor="middle" font-size="8" fill="#92400E">Call RPC Method</text>

        <!-- Arrows -->
        <path d="M 169 68 L 465 68" stroke="#059669" stroke-width="1.8" marker-end="url(#arrow-green)"/>
        <text x="318" y="62" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">1. SD: OfferService (UDP 30490 Multicast)</text>

        <path d="M 468 102 L 173 102" stroke="#18181B" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <text x="318" y="96" text-anchor="middle" font-size="8.5" font-weight="700" fill="#18181B">2. SD: SubscribeEventGroup → Ack</text>

        <path d="M 169 134 L 465 134" stroke="#2563EB" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <text x="318" y="128" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1E40AF">3. Event Notification (Payload serialized Big-Endian)</text>

        <path d="M 468 164 L 173 164" stroke="#D97706" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <text x="318" y="158" text-anchor="middle" font-size="8.5" font-weight="700" fill="#92400E">4. Request / Response (Method RPC) &amp; Field Get/Set</text>
      </svg>
    `,
    sections: [
      {
        title: "Cơ chế SOME/IP & Service Discovery (SD) trên Automotive Ethernet",
        body: "Thay vì gửi tín hiệu tĩnh theo chu kỳ như CAN (dù không ai cần vẫn gửi gây nghẽn băng thông), **SOME/IP** hoạt động theo mô hình **Service-Oriented (Publish/Subscribe & RPC)** trên UDP/TCP:",
        points: [
          "**SOME/IP-SD (UDP Multicast Port 30490)**: Khi Server khởi động, nó phát `OfferService` (kèm Service ID, Instance ID, IP/Port, TTL). Client cần dịch vụ sẽ phát `FindService` và gửi `SubscribeEventGroup` để chỉ nhận đúng dữ liệu mình cần.",
          "**Phân biệt 3 khái niệm cốt lõi**: (1) **Method** = lời gọi hàm RPC (`Request/Response` hoặc `Fire & Forget`); (2) **Event** = Pub/Sub một chiều khi có sự kiện hoặc theo chu kỳ; (3) **Field** = thuộc tính có trạng thái (gồm `Getter`, `Setter`, `Notifier` — điểm khác biệt lớn nhất là Client vừa subscribe sẽ nhận ngay **Initial Event** chứa giá trị hiện tại).",
          "**Kiến trúc `vsomeip` trên Linux**: Mỗi ECU chỉ chạy 1 **Routing Manager** (`routingmanagerd`) quản lý bảng dịch vụ và giao tiếp Ethernet ra ngoài; các process cùng ECU trao đổi nội bộ cực nhanh qua Unix Domain Socket / Shared Memory."
        ]
      },
      {
        title: "Chẩn đoán UDS (ISO 14229) & Transport Layer (ISO-TP / DoIP)",
        body: "UDS là ngôn ngữ chuẩn toàn cầu giữa Máy chẩn đoán (Tester) và ECU để đọc lỗi (DTC), đọc/ghi cấu hình (DID) và Flash Firmware:",
        points: [
          "**Tầng vận chuyển**: Trên CAN (8B/64B), gói UDS dài hàng KB được phân mảnh bởi **ISO-TP (ISO 15765-2)** qua Single Frame / First Frame / Flow Control / Consecutive Frame. Trên Automotive Ethernet, UDS chạy qua **DoIP (Diagnostics over IP — ISO 13400, TCP/UDP port 13400)** giúp tốc độ flash nhanh gấp hàng chục lần.",
          "**Cấu trúc phản hồi**: Positive Response luôn là **`SID + 0x40`** (vd: `0x22 → 0x62`). Negative Response là **`0x7F [SID] [NRC]`** — quan trọng nhất là **NRC `0x78` (ResponsePending)** báo Tester chuyển sang chờ P2* timeout (~5s) khi ECU đang xóa Flash lâu."
        ]
      }
    ],
    markdown: `
## 1. 🌐 SOME/IP & SOME/IP-SD (Service-Oriented Middleware over IP)

Khác với CAN luôn phát tín hiệu định kỳ gây lãng phí băng thông, **SOME/IP** chạy trên Automotive Ethernet (UDP/TCP) và chỉ truyền dữ liệu tới đúng ECU đã đăng ký (**Publish/Subscribe & RPC**):

\`\`\`mermaid
sequenceDiagram
    autonumber
    participant S as Server ECU (ADAS / Service 0x1234)
    participant C as Client ECU (IVI / vsomeip)
    S->>C: SOME/IP-SD: OfferService (UDP Multicast 30490)
    C->>S: SOME/IP-SD: SubscribeEventGroup
    S-->>C: SOME/IP-SD: SubscribeEventGroupAck
    S->>C: Field Initial Event (Giá trị trạng thái hiện tại!)
    S->>C: Event Notification (UDP/TCP Big-Endian Payload)
    C->>S: Method RPC Request
    S-->>C: Method RPC Response
\`\`\`

### Phân biệt 3 khái niệm cốt lõi của SOME/IP:
1. **Method**: Gọi hàm từ xa (RPC), gồm \`Request/Response\` hoặc \`Fire & Forget\` (không cần trả lời).
2. **Event**: Pub/Sub một chiều từ Server bắn khi có dữ liệu mới hoặc theo chu kỳ.
3. **Field**: Biểu diễn một **trạng thái** (có \`Getter\`, \`Setter\`, và \`Notifier\`). **Điểm khác biệt ăn điểm khi phỏng vấn**: ngay khi Client vừa subscribe một Field, Server sẽ gửi tức thì **Initial Event** chứa giá trị hiện tại!

> [!TIP]
> **Kiến trúc \`vsomeip\` trên Embedded Linux:** Trên 1 ECU chỉ có duy nhất 1 **Routing Manager** (\`routingmanagerd\`) quản lý kết nối Ethernet ra ngoài; các process cục bộ giao tiếp với nhau cực nhanh qua **Unix Domain Socket / Shared Memory** thay vì đẩy vòng ra card mạng!

---

## 2. 🔧 Chẩn Đoán ECU Với UDS (ISO 14229) & Transport Layer (ISO-TP / DoIP)

**UDS (Unified Diagnostic Services)** là giao thức chuẩn để đọc mã lỗi (DTC), đọc/ghi thông số (DID) và **Flash Firmware**:
- **Tầng vận chuyển**: Trên CAN (8B/64B), bản tin UDS dài hàng KB được phân mảnh bởi **ISO-TP (ISO 15765-2)** qua \`Single Frame / First Frame / Flow Control / Consecutive Frame\`. Trên Ethernet, UDS chạy qua **DoIP (ISO 13400, TCP/UDP port 13400)** cho tốc độ flash siêu nhanh.
- **Quy tắc phản hồi**:
  - **Positive Response** = \`SID + 0x40\` (vd: \`0x22 → 0x62\`, \`0x10 → 0x50\`).
  - **Negative Response** = \`0x7F [SID] [NRC]\` — đặc biệt nhớ **NRC \`0x78\` (ResponsePending)** báo Tester chuyển sang chờ **P2\* timeout (~5000ms)** thay vì ngắt kết nối khi ECU đang xóa Flash lâu!
`,
    code: `// Các UDS Service ID (SID) kỹ sư Automotive PHẢI thuộc lòng khi phỏng vấn:
// 0x10 - DiagnosticSessionControl (01: Default, 02: Programming, 03: Extended)
// 0x11 - ECUReset (01: HardReset, 03: SoftReset)
// 0x14 - ClearDiagnosticInformation (Xóa mã lỗi DTC)
// 0x19 - ReadDTCInformation (Đọc mã lỗi DTC)
// 0x22 - ReadDataByIdentifier (DID) / 0x2E - WriteDataByIdentifier
// 0x27 - SecurityAccess (Request Seed → Send Key để mở khóa flash/write)
// 0x31 - RoutineControl (Start/Stop/Result các routine kiểm tra/erase flash)
// 0x34 / 0x36 / 0x37 - RequestDownload → TransferData → RequestTransferExit (Flashing!)
// 0x3E - TesterPresent (Keep-alive giữ session không bị timeout về Default)
// Positive Response = SID + 0x40 (vd: 0x22 → 0x62)
// Negative Response = 0x7F [SID] [NRC] (vd: 0x78 = ResponsePending!)`,
    pitfalls: [
      "Trong UDS, khi ECU cần nhiều thời gian xóa flash (lâu hơn P2 timeout ~50ms), ECU gửi **NRC 0x78 (RequestCorrectlyReceived-ResponsePending)** để báo Tester chuyển sang chờ **P2* timeout** (~5000ms) thay vì ngắt kết nối.",
      "SOME/IP **Field** khác **Event** ở chỗ: Field có giá trị trạng thái (Getter + Setter + Notifier) và ngay khi Client vừa Subscribe, Server sẽ gửi ngay giá trị hiện tại (Initial Event); còn Event chỉ bắn khi có sự kiện mới.",
      "Với **vsomeip** trên Embedded Linux: 1 ECU chỉ có 1 **Routing Manager** (thường chạy dạng daemon `routingmanagerd`), các process khác trong cùng ECU giao tiếp nội bộ qua Unix Domain Socket + Shared Memory trước khi đi ra Ethernet!"
    ]
  },
  {
    id: "auto-iso26262-safety",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Expert",
    readTime: "4 phút",
    title: "ISO 26262 Functional Safety (ASIL) & FFI / E2E Protection",
    subtitle: "QM → ASIL A/B/C/D, Freedom From Interference (FFI), MISRA C++, E2E CRC/Counter",
    tldr: "ISO 26262 quản lý rủi ro hỏng hóc điện/điện tử (E/E) dựa trên 3 yếu tố: **Severity (S), Exposure (E), Controllability (C)** → ra mức **QM hoặc ASIL A–D**. Khi chạy app ASIL chung SoC với app QM (Linux), bắt buộc phải đảm bảo **FFI (Freedom From Interference)** về Memory, Timing và Communication.",
    diagram: `
      <svg viewBox="0 0 640 185" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="185" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">MIXED-CRITICALITY AUTOMOTIVE SoC &amp; FFI (FREEDOM FROM INTERFERENCE)</text>

        <!-- Hypervisor Layer -->
        <rect x="22" y="130" width="596" height="38" rx="10" fill="#18181B"/>
        <text x="320" y="153" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">Type-1 Safety Hypervisor (QNX Hypervisor / PikeOS / Xen) + Hardware MMU/SMMU/MPU</text>

        <!-- VM 1: Safety Cluster -->
        <rect x="22" y="42" width="186" height="80" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="34" y="60" font-size="9.5" font-weight="800" fill="#065F46">Safety OS (QNX / RTOS)</text>
        <text x="34" y="75" font-size="8.5" font-weight="700" fill="#059669">ASIL-B / ASIL-D</text>
        <text x="34" y="91" font-size="8" fill="#047857">• Digital Cluster Telltales</text>
        <text x="34" y="104" font-size="8" fill="#047857">• Rear Camera / Safety Chime</text>

        <!-- VM 2: Linux IVI -->
        <rect x="226" y="42" width="188" height="80" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="238" y="60" font-size="9.5" font-weight="800" fill="#18181B">Embedded Linux / AAOS</text>
        <text x="238" y="75" font-size="8.5" font-weight="700" fill="#71717A">QM (Quality Management)</text>
        <text x="238" y="91" font-size="8" fill="#52525B">• Navigation, Media, Apps</text>
        <text x="238" y="104" font-size="8" fill="#52525B">• Crash KHÔNG ảnh hưởng Cluster!</text>

        <!-- Safety Island MCU -->
        <rect x="432" y="42" width="186" height="80" rx="12" fill="#FEF3C7" stroke="#F59E0B"/>
        <text x="444" y="60" font-size="9.5" font-weight="800" fill="#92400E">Safety Island (Lockstep R52)</text>
        <text x="444" y="75" font-size="8.5" font-weight="700" fill="#B45309">ASIL-D Hardware Monitor</text>
        <text x="444" y="91" font-size="8" fill="#78350F">• External Watchdog, Voltage/Temp</text>
        <text x="444" y="104" font-size="8" fill="#78350F">• Safe State Transition</text>
      </svg>
    `,
    sections: [
      {
        title: "Phân loại ASIL (QM → ASIL A/B/C/D) & Quy trình HARA",
        body: "**ISO 26262** không đảm bảo xe 'không bao giờ hỏng' mà đảm bảo rủi ro do lỗi điện/điện tử (E/E) giảm xuống mức chấp nhận được. Ở bước **HARA (Hazard Analysis and Risk Assessment)**, mỗi tình huống nguy hiểm được chấm theo 3 trục:",
        points: [
          "**Severity (S0–S3)**: Mức độ nghiêm trọng của chấn thương (S3 = nguy hiểm tính mạng).",
          "**Exposure (E0–E4)**: Tần suất xảy ra tình huống lái xe đó (E4 = xảy ra thường xuyên).",
          "**Controllability (C0–C3)**: Khả năng tài xế tự xử lý/tránh tai nạn (C3 = khó/không thể kiểm soát).",
          "Kết hợp `(S, E, C)` ra mức **QM** (chỉ cần quản lý chất lượng chuẩn) hoặc **ASIL A → D** (ASIL-D khắt khe nhất: phanh tự động, lái điện EPS, túi khí — yêu cầu 100% **MC/DC Code Coverage**, Lockstep CPU, review độc lập)."
        ]
      },
      {
        title: "Freedom From Interference (FFI) trên Mixed-Criticality SoC",
        body: "Khi phần mềm **QM** (như Embedded Linux/Android IVI) chạy chung SoC với phần mềm **ASIL-B** (như Digital Cluster Telltales / Rear Camera), bạn bắt buộc phải chứng minh **FFI** trên 3 trục nếu không muốn phải làm lại toàn bộ Linux theo chuẩn ASIL:",
        points: [
          "**Spatial / Memory FFI**: Dùng Type-1 Hypervisor + MMU + **SMMU/IOMMU** cô lập hoàn toàn vùng RAM và kênh DMA giữa các VM.",
          "**Temporal / Execution FFI**: Tách CPU Core riêng hoặc Time Partitioning + External Hardware Watchdog để Linux bị treo/100% CPU không làm trễ khung hình Cluster.",
          "**Communication FFI (E2E Protection)**: Mọi gói tin CAN / SOME-IP / Shared Memory giữa QM và ASIL phải bọc **AUTOSAR E2E**: gồm **CRC** (tính kèm DataID chống giả/hỏng bit), **Alive Counter** (tăng dần chống mất/lặp/treo ECU), và **Timeout Detection**."
        ]
      }
    ],
    markdown: `
## 1. 🛡️ ISO 26262 Functional Safety: Quy Trình HARA & Phân Cấp ASIL

**ISO 26262** là tiêu chuẩn an toàn chức năng cho hệ thống điện/điện tử (E/E) trên ô tô. Ở bước **HARA (Hazard Analysis & Risk Assessment)**, mỗi mối nguy được đánh giá theo 3 trục:
- **Severity (\`S0–S3\`)**: Mức độ chấn thương nếu xảy ra tai nạn (\`S3\` = nguy hiểm tính mạng).
- **Exposure (\`E0–E4\`)**: Tần suất xuất hiện tình huống lái xe đó (\`E4\` = rất thường xuyên).
- **Controllability (\`C0–C3\`)**: Khả năng tài xế tự kiểm soát/tránh được tai nạn (\`C3\` = gần như không thể kiểm soát).

Kết hợp \`(S, E, C)\` quyết định mức **QM** (chỉ cần quản lý chất lượng chuẩn) hoặc **ASIL A → B → C → D** (**ASIL-D** khắt khe nhất: phanh ABS/AEB, lái điện EPS, túi khí — yêu cầu 100% **MC/DC Coverage**, CPU Lockstep, kiểm thử độc lập).

---

## 2. 🔒 Freedom From Interference (FFI) Trên Mixed-Criticality SoC

Khi chạy **Embedded Linux/Android IVI (QM)** chung 1 con chip SoC với **Digital Cluster / Rear Camera (ASIL-B)**, bạn bắt buộc phải chứng minh **FFI (Không gây nhiễu lẫn nhau)** trên **3 trục bắt buộc**:

| Trục FFI | Nguy cơ từ phần mềm QM (Linux) | Cơ chế bảo vệ phần cứng & phần mềm |
| :--- | :--- | :--- |
| **1. Spatial (Memory)** | Linux crash, ghi đè RAM hoặc kích hoạt DMA phá vùng nhớ Cluster | **Type-1 Hypervisor (QNX)** + **MMU Stage-2** + **SMMU/IOMMU** cô lập tuyệt đối RAM & DMA |
| **2. Temporal (Timing)** | Linux lặp vô hạn 100% CPU hoặc bão IRQ làm đứng hình đồng hồ tốc độ | **CPU Core Pinning / Static Time Partitioning** + **External Hardware Watchdog** |
| **3. Communication** | Gói tin CAN/SOME-IP bị mất, lặp, trễ, giả mạo hoặc hỏng bit | **AUTOSAR E2E Protection**: **CRC** (kèm DataID) + **Alive Counter** + **Timeout Check** |

> [!IMPORTANT]
> **Phân biệt ISO 26262 (Safety) vs ISO/SAE 21434 (Cybersecurity):**
> - **ISO 26262 (Safety)**: Bảo vệ hệ thống trước **lỗi vô tình** (hỏng phần cứng, bug phần mềm, nhiễu điện) → dùng E2E CRC, Watchdog, Lockstep, Safe State.
> - **ISO/SAE 21434 (Cybersecurity)**: Bảo vệ hệ thống trước **tấn công có chủ ý** (hacker giả mạo gói CAN, sửa firmware) → dùng Secure Boot (HSM/OTP), \`dm-verity\`, và **SecOC** (AES-CMAC + Freshness Value).
`,
    code: `// AUTOSAR E2E (End-to-End) Protection cho bản tin an toàn (CAN / SOME-IP)
// Chống: Repetition, Loss, Delay, Masquerade, Corruption!
struct SafetyCanPayload {
    uint8_t  crc8;        // CRC tính trên (DataID + Counter + Signal Data)
    uint8_t  aliveCounter;// Tăng 0..14 mỗi chu kỳ (phát hiện mất gói / lặp gói / treo ECU)
    uint16_t brakeTorque; // Dữ liệu thực tế
};
// Coding Standard cho ASIL C++: AUTOSAR C++14 / MISRA C++:2023
// - Cấm dynamic memory sau init (no new/malloc runtime)
// - Cấm recursion, cấm implicit narrowing conversion, cấm C-style cast
// - Static Analysis (Coverity / Polyspace / clang-tidy) + 100% MC/DC coverage (ASIL-D)`,
    pitfalls: [
      "Linux kernel tiêu chuẩn KHÔNG được chứng nhận ASIL-B/D (chỉ đạt QM) vì codebase quá lớn và không phát triển theo quy trình ISO 26262. Muốn đạt ASIL phải dùng **QNX Safety**, **SafeRTOS**, **Safety Island MCU**, hoặc kiến trúc **Safety Monitor + Decomposition**.",
      "Phân biệt 3 trục của **FFI (Freedom From Interference)**: (1) Spatial/Memory (MMU/MPU/SMMU), (2) Temporal/Execution (Time Partitioning, Watchdog, CPU pinning), (3) Communication (E2E CRC + Alive Counter + Timeout).",
      "Phân biệt **ISO 26262 (Safety — chống lỗi vô tình)** vs **ISO/SAE 21434 (Cybersecurity — chống tấn công có chủ ý)**: SecOC (Secure Onboard Communication dùng CMAC + Freshness Value) chống giả mạo gói tin CAN."
    ]
  }
];
