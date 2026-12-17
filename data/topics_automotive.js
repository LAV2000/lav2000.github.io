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
