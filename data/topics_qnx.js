// ============================================================================
// DATA MODULE 5: QNX NEUTRINO RTOS, QNX IPC & QNX HYPERVISOR
// (Synthesized from /home/vanla/worker/qnx-course)
// ============================================================================
window.TOPICS_QNX = [
  {
    id: "qnx-microkernel-scheduling",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    readTime: "4 phút",
    title: "QNX Microkernel (procnto) & Thread-Centric Scheduling (0–255)",
    subtitle: "Fully Preemptible Microkernel, Kernel Call (CamelCase), Thread Priority 0–255 & FIFO/RR/Sporadic",
    tldr: "QNX chỉ lập lịch **Thread** (hoàn toàn KHÔNG lập lịch Process). `procnto` (PID 1) gom Microkernel (Ring 0 — chỉ lo Interrupt Dispatch + IPC + Scheduling) và Process Manager (Memory/MMU + Pathname Space). Mọi Driver, FileSystem, Network đều chạy ở User Space độc lập — crash 1 driver không làm sập OS!",
    diagram: `
      <svg viewBox="0 0 640 205" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="205" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">QNX MICROKERNEL ARCHITECTURE &amp; PRIORITY SPECTRUM</text>

        <!-- User Space Drivers & Apps -->
        <rect x="22" y="38" width="136" height="62" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="90" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#18181B">App Processes</text>
        <text x="90" y="72" text-anchor="middle" font-size="8" fill="#52525B">Cluster HMI / ADAS</text>
        <text x="90" y="86" text-anchor="middle" font-size="8" fill="#059669" font-weight="700">MMU Isolated (EL0)</text>

        <rect x="168" y="38" width="144" height="62" rx="12" fill="#ECFDF5" stroke="#10B981"/>
        <text x="240" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">Resource Managers</text>
        <text x="240" y="72" text-anchor="middle" font-size="8" fill="#047857">devc-ser, devb-*, CAN</text>
        <text x="240" y="86" text-anchor="middle" font-size="8" fill="#065F46" font-weight="700">User Space Drivers!</text>

        <rect x="322" y="38" width="136" height="62" rx="12" fill="#EFF6FF" stroke="#60A5FA"/>
        <text x="390" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E40AF">OS Services</text>
        <text x="390" y="72" text-anchor="middle" font-size="8" fill="#1E3A8A">io-sock, pipe, mqueue</text>
        <text x="390" y="86" text-anchor="middle" font-size="8" fill="#2563EB" font-weight="700">Pay-As-You-Go</text>

        <!-- Priority Scale on Right -->
        <rect x="470" y="38" width="148" height="148" rx="12" fill="#18181B"/>
        <text x="544" y="56" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF">THREAD PRIORITY</text>
        <rect x="482" y="66" width="124" height="22" rx="5" fill="#DC2626"/>
        <text x="544" y="80" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFFFF">64–255: Privileged / IRQ</text>
        <rect x="482" y="94" width="124" height="22" rx="5" fill="#059669"/>
        <text x="544" y="108" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFFFF">10–63: Normal / RT App</text>
        <rect x="482" y="122" width="124" height="22" rx="5" fill="#3F3F46"/>
        <text x="544" y="136" text-anchor="middle" font-size="8" font-weight="700" fill="#E4E4E7">1–9: Low / Background</text>
        <rect x="482" y="150" width="124" height="22" rx="5" fill="#27272A"/>
        <text x="544" y="164" text-anchor="middle" font-size="8" fill="#A1A1AA">0: Idle Thread (per core)</text>

        <!-- Message Bus arrow -->
        <line x1="90" y1="100" x2="90" y2="122" stroke="#18181B" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <line x1="240" y1="100" x2="240" y2="122" stroke="#059669" stroke-width="1.8" marker-end="url(#arrow-green)"/>
        <line x1="390" y1="100" x2="390" y2="122" stroke="#18181B" stroke-width="1.8" marker-end="url(#arrow-dark)"/>

        <!-- procnto (Microkernel + Process Manager) -->
        <rect x="22" y="126" width="436" height="60" rx="12" fill="#18181B"/>
        <text x="240" y="145" text-anchor="middle" font-size="10" font-weight="800" fill="#34D399">procnto (PID 1) = Microkernel (nto) + Process Manager (proc)</text>
        <text x="240" y="162" text-anchor="middle" font-size="8.5" fill="#E4E4E7">• Kernel (Ring 0): IPC Engine, Thread Scheduler, HW Interrupt Dispatch (Fully Preemptible)</text>
        <text x="240" y="176" text-anchor="middle" font-size="8.5" fill="#A1A1AA">• Proc Manager: MMU Address Space, Pathname Space, Process/Ability Security</text>
      </svg>
    `,
    sections: [
      {
        title: "Kiến trúc `procnto` (PID 1) & 4 đặc tính của Kernel Call trong QNX",
        body: "Khác với Linux Monolithic đặt mọi driver vào Ring 0, QNX giữ hạt nhân siêu nhỏ (**Microkernel `nto`**) chỉ làm đúng 3 việc: **IPC Engine**, **Thread Scheduling**, và **Hardware Interrupt Dispatch**. Microkernel ghép chung với **Process Manager (`proc`)** (quản lý MMU, tạo process, Pathname Space) tạo thành thực thể duy nhất `procnto` (PID 1).",
        points: [
          "**Quy ước CamelCase**: Các hàm gọi thẳng vào Microkernel viết CamelCase (`MsgSend()`, `ThreadCreate()`, `InterruptAttach()`), còn hàm POSIX tiêu chuẩn viết thường (`read()`, `pthread_create()`). Luôn ưu tiên dùng POSIX cover function để code dễ port.",
          "**Điều gì xảy ra khi gọi Kernel Call?**: Thread thực hiện Software Trap → (1) Nâng đặc quyền lên Ring 0, (2) Hiển lộ không gian địa chỉ `procnto`, (3) Chuyển sang dùng **Kernel Stack** riêng để chống tràn stack từ user.",
          "**Preemptible & Giữ nguyên Priority**: Dù đang chạy bên trong Kernel Call, thread đó **vẫn giữ nguyên Priority P** và **hoàn toàn có thể bị tiếm quyền (preempt)** bởi thread ưu tiên cao hơn hoặc Hardware IRQ → đảm bảo tính tất định cứng (Hard Determinism)."
        ]
      },
      {
        title: "Lập lịch Thread-Centric (0–255) & Thuật toán FIFO / RR / Sporadic",
        body: "Nguyên lý số 1 của QNX Neutrino: **QNX chỉ lập lịch cho Thread, hoàn toàn KHÔNG lập lịch cho Process** (Process chỉ là vỏ chứa không gian địa chỉ MMU và tài nguyên).",
        points: [
          "**Thang Priority 0–255**: `0` dành riêng cho Idle thread trên từng core; `10` là mặc định cho ứng dụng thường; `1–63` cho non-root; `64–255` là vùng đặc quyền (cần `PROCMGR_AID_PRIORITY`) thường dùng cho driver/IRQ thread.",
          "**Quy tắc Preemptive tuyệt đối**: Ở bất kỳ thời điểm nào, thread có Priority cao nhất ở trạng thái `READY` chắc chắn được chạy. Không có cơ chế chia công bằng giữa các Process như Linux CFS.",
          "**Priority Inheritance (PI) xuyên suốt IPC**: Khi thread ưu tiên cao gửi `MsgSend()` tới một server/driver đang chạy ở priority thấp, QNX tự động nâng priority của thread server lên bằng client cho tới khi `MsgReply()` xong."
        ]
      }
    ],
    code: `// Quy ước QNX: Kernel Call viết CamelCase (MsgSend, ThreadCreate, InterruptAttach)
// Ưu tiên dùng POSIX cover functions (pthread_create, read, write) để portable!

// Thiết lập Priority & Scheduling Policy cho Thread trong QNX (FIFO / RR)
struct sched_param sp;
sp.sched_priority = 30; // Default thường là 10; >63 cần PROCMGR_AID_PRIORITY
pthread_setschedparam(pthread_self(), SCHED_FIFO, &sp);

// Khởi chạy process với priority ban đầu cho main thread (CLI trên QNX)
// on -p 25f ./my_adas_app    (Priority 25, SCHED_FIFO)
// pidin -p my_adas_app       (Xem chi tiết thread, state, priority, blocked-on)`,
    pitfalls: [
      "Khi một thread gọi **Kernel Call** (vd: `MsgSend`), nó nâng lên Ring 0 + đổi sang Kernel Stack nhưng **vẫn giữ nguyên Priority P** và **hoàn toàn có thể bị Preempt** bởi thread ưu tiên cao hơn hoặc Hardware IRQ → đây là nền tảng của tính tất định (determinism) trong QNX.",
      "Khác Linux, trong QNX **không có khái niệm Priority của Process** — tham số `on -p 20` chỉ gán priority 20 cho **thread đầu tiên** của process đó.",
      "Chú ý khi nâng priority quá cao (`> 63`): nếu thread của bạn bị vòng lặp vô hạn với `SCHED_FIFO` ở priority cao hơn shell/sshd/driver, bạn sẽ khóa cứng toàn bộ core đó!"
    ]
  },
  {
    id: "qnx-resource-manager-boot-sec",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    readTime: "4 phút",
    title: "QNX Resource Manager, Boot Sequence (syspage) & Security (secpol)",
    subtitle: "open() 2-chặng vs read/write trực tiếp, IPL/Startup/syspage, procmgr_ability() & secpol",
    tldr: "Driver trên QNX là **Resource Manager (RM)** chạy ở User Space: pha `open()` hỏi `procnto` phân giải đường dẫn `/dev/*` lấy `{PID, chid}`, sau đó mọi `read()/write()/devctl()` gửi thẳng `MsgSend()` tới RM không qua trung gian. Bảo mật dùng 3 lớp: POSIX rights + `procmgr_ability()` (bẻ nhỏ quyền Root) + `secpol`.",
    diagram: `
      <svg viewBox="0 0 640 205" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="205" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="24" font-size="11" font-weight="800" fill="#18181B">QNX RESOURCE MANAGER: 2-PHASE COMMUNICATION</text>

        <!-- Client -->
        <rect x="22" y="38" width="120" height="84" rx="12" fill="#18181B"/>
        <text x="82" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">Client App</text>
        <text x="82" y="78" text-anchor="middle" font-size="8.5" fill="#34D399">open("/dev/can0")</text>
        <text x="82" y="95" text-anchor="middle" font-size="8.5" fill="#60A5FA">read() / write()</text>
        <text x="82" y="110" text-anchor="middle" font-size="8" fill="#A1A1AA">Standard POSIX</text>

        <!-- procnto -->
        <rect x="255" y="36" width="136" height="44" rx="10" fill="#FEF3C7" stroke="#F59E0B"/>
        <text x="323" y="54" text-anchor="middle" font-size="9" font-weight="800" fill="#92400E">procnto (Pathname)</text>
        <text x="323" y="69" text-anchor="middle" font-size="8" fill="#B45309">Trả về {PID, chid}</text>

        <!-- RM -->
        <rect x="478" y="38" width="140" height="84" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="548" y="60" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">Resource Manager</text>
        <text x="548" y="76" text-anchor="middle" font-size="8" fill="#047857">User-Space Driver</text>
        <text x="548" y="92" text-anchor="middle" font-size="8" fill="#047857">Alloc OCB on open()</text>
        <text x="548" y="108" text-anchor="middle" font-size="8" fill="#065F46" font-weight="700">iofunc_* framework</text>

        <!-- Phase 1 arrow -->
        <path d="M 142 56 L 250 56" stroke="#D97706" stroke-width="1.8" marker-end="url(#arrow-dark)"/>
        <text x="196" y="49" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">Pha 1: open()</text>
        <path d="M 391 56 L 474 56" stroke="#D97706" stroke-width="1.8" stroke-dasharray="4 2" marker-end="url(#arrow-dark)"/>

        <!-- Phase 2 direct arrow -->
        <path d="M 142 102 L 474 102" stroke="#059669" stroke-width="2.2" marker-end="url(#arrow-green)"/>
        <text x="310" y="95" text-anchor="middle" font-size="8.5" font-weight="800" fill="#065F46">Pha 2: read() / write() / devctl() → MsgSend TRỰC TIẾP (Zero Intermediary!)</text>

        <!-- Boot Pipeline Bar -->
        <rect x="22" y="138" width="596" height="52" rx="12" fill="#18181B"/>
        <text x="34" y="156" font-size="9" font-weight="800" fill="#34D399">🚀 QNX BOOT PIPELINE (4 GIAI ĐOẠN):</text>
        <text x="34" y="173" font-size="8.5" font-family="monospace" fill="#FFFFFF">1. ROM/Bootloader → 2. IPL (Load IFS) → 3. Startup (tạo syspage mô tả HW) → 4. procnto + Boot Script</text>
        <text x="34" y="185" font-size="8" fill="#A1A1AA">🔒 Bảo mật: Không chạy driver bằng Root! Dùng procmgr_ability() (vd: PROCMGR_AID_INTERRUPT, MEM_PHYS) + secpol</text>
      </svg>
    `,
    sections: [
      {
        title: "Resource Manager (RM): Tại sao Driver QNX chạy ở User Space vẫn cực nhanh?",
        body: "Resource Manager là tiến trình User Space đăng ký quản lý 1 nhánh đường dẫn (vd: `/dev/ser1`, `/dev/can0`) và cung cấp API POSIX chuẩn (`open`, `read`, `write`, `devctl`). Giao tiếp được tối ưu thành 2 pha:",
        points: [
          "**Pha 1 — `open()` (Thiết lập kết nối qua `procnto`)**: Client gửi `MsgSend` tới `procnto` hỏi ai quản lý `/dev/can0` → `procnto` trả về `{PID, chid}` của RM → Client gọi `ConnectAttach()` lấy `fd` (`coid`) → Client gửi thông điệp `_IO_CONNECT` tới RM để xác thực quyền và tạo **OCB (Open Control Block)**.",
          "**Pha 2 — `read()` / `write()` / `devctl()` (Trực tiếp Zero-Intermediary)**: Từ đây trở đi, mọi lệnh đọc/ghi gửi `MsgSend()` **thẳng từ Client tới RM** qua `fd` mà **không bao giờ qua `procnto`** nữa!",
          "**Lợi thế Safety & Hot-Restart**: Driver crash chỉ làm chết đúng tiến trình User Space đó; hệ thống không Kernel Panic và có thể `slay` + khởi động lại driver tức thì."
        ]
      },
      {
        title: "4 giai đoạn Boot của QNX & Vai trò của `syspage`",
        body: "QNX áp dụng triết lý **Pay-As-You-Go** (chỉ khởi chạy những dịch vụ thực sự cần thiết như `io-sock`, `pipe`, `mqueue`, `dumper` trong Boot Script):",
        points: [
          "**1. ROM / Bootloader** (U-Boot/UEFI) → **2. IPL (Initial Program Loader)**: Nạp ảnh hệ thống IFS (Image File System) từ Flash vào RAM.",
          "**3. Startup**: Khởi tạo phần cứng SoC tối thiểu và xây dựng cấu trúc dữ liệu chỉ đọc **`syspage` (System Page)** mô tả toàn bộ CPU cores, RAM map, interrupt controller, clocks.",
          "**4. `procnto` + Boot Script**: `procnto` đọc `syspage` (tách biệt hoàn toàn khỏi phần cứng board cụ thể — giống vai trò Device Tree của Linux) rồi chạy Boot Script khởi động các driver & app RT."
        ]
      },
      {
        title: "Mô hình Bảo mật 3 lớp: POSIX Rights + `procmgr_ability()` + `secpol`",
        body: "Mô hình Root/Non-root truyền thống của Unix quá nguy hiểm (1 driver chạy Root bị hack = mất toàn xe). QNX giải quyết bằng cách bẻ nhỏ quyền Root thành các **Abilities** độc lập (`PROCMGR_AID_INTERRUPT`, `PROCMGR_AID_MEM_PHYS`, `PROCMGR_AID_PRIORITY`...) qua `procmgr_ability()`, rồi kết hợp **Security Policies (`secpol`)** (Mandatory Access Control nạp lúc boot) để cưỡng chế quyền tối thiểu (Least Privilege)."
      }
    ],
    code: `// 1. Phân rã quyền Root bằng procmgr_ability() — chỉ giữ đúng quyền cần thiết rồi drop root!
procmgr_ability(0,
    PROCMGR_ADN_NONROOT | PROCMGR_AOP_ALLOW | PROCMGR_AID_INTERRUPT,
    PROCMGR_ADN_NONROOT | PROCMGR_AOP_ALLOW | PROCMGR_AID_MEM_PHYS,
    PROCMGR_AID_EOL);
setuid(1000); // Hạ xuống non-root nhưng vẫn bắt được IRQ & mmap thanh ghi!

// 2. Cấu trúc cốt lõi của 1 QNX Resource Manager (C Library Framework):
// - dispatch_create() → resmgr_attach(dpp, &attr, "/dev/my_ecu", ...)
// - iofunc_func_init() → gắn callback io_read, io_write, io_devctl
// - Vòng lặp: dispatch_block(ctp) → dispatch_handler(ctp)`,
    pitfalls: [
      "`syspage` (System Page) là cấu trúc dữ liệu read-only do **Startup** tạo ra lúc boot (mô tả CPU cores, RAM, interrupt controller, clocks) rồi bàn giao cho `procnto` — giúp `procnto` tách biệt hoàn toàn khỏi chi tiết phần cứng board cụ thể.",
      "Trong hệ thống an toàn (Safety), dịch vụ `dumper` (ghi core dump khi crash) mang lại trade-off: hữu ích để debug nhưng ghi file lớn có thể chiếm CPU/Disk hoặc làm lộ bộ nhớ nhạy cảm trên bản production.",
      "Khác Linux cần rebuild kernel module khi sửa driver, trên QNX bạn có thể `slay devc-my_driver` và khởi chạy lại bản driver mới ngay ở User Space mà không cần reboot hệ thống!"
    ]
  },
  {
    id: "qnx-ipc-pulse-multiplexing",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Expert",
    readTime: "5 phút",
    title: "QNX Native IPC (Message Passing / Pulse) & Combining POSIX IPC",
    subtitle: "MsgSend/MsgReceive/MsgReply, Pulse (SIGEV_PULSE) Multiplexing, SHM & sigwaitinfo()",
    tldr: "QNX Message Passing (`MsgSend`/`MsgReceive`/`MsgReply`) là RPC đồng bộ tốc độ cực cao có tích hợp sẵn **Priority Inheritance**. Để 1 thread duy nhất lắng nghe đồng thời nhiều nguồn (POSIX MQ, Socket/Pipe, Timer, Native Msg), dùng **QNX Pulse (`SIGEV_PULSE`)** gom toàn bộ sự kiện bất đồng bộ về 1 điểm chờ `MsgReceive()` duy nhất!",
    diagram: `
      <svg viewBox="0 0 640 205" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="205" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="24" font-size="11" font-weight="800" fill="#18181B">SINGLE-THREADED MULTIPLEXING VỀ MsgReceive() BẰNG QNX PULSE</text>

        <!-- Left sources -->
        <rect x="22" y="40" width="168" height="34" rx="8" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="34" y="55" font-size="9" font-weight="800" fill="#18181B">POSIX Message Queue</text>
        <text x="34" y="67" font-size="7.5" fill="#71717A">mq_notify(mqd, &amp;sigev_pulse)</text>

        <rect x="22" y="82" width="168" height="34" rx="8" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="34" y="97" font-size="9" font-weight="800" fill="#18181B">Socket / Pipe / Serial</text>
        <text x="34" y="109" font-size="7.5" fill="#71717A">ionotify(fd, _NOTIFY_ACTION_POLLARM)</text>

        <rect x="22" y="124" width="168" height="34" rx="8" fill="#ECFDF5" stroke="#10B981"/>
        <text x="34" y="139" font-size="9" font-weight="800" fill="#065F46">QNX Native Client</text>
        <text x="34" y="151" font-size="7.5" fill="#047857">MsgSend() (Sync RPC + PI)</text>

        <!-- Arrows to Channel -->
        <path d="M 190 57 L 254 92" stroke="#18181B" stroke-width="1.6" marker-end="url(#arrow-dark)"/>
        <path d="M 190 99 L 254 99" stroke="#18181B" stroke-width="1.6" marker-end="url(#arrow-dark)"/>
        <path d="M 190 141 L 254 106" stroke="#059669" stroke-width="1.8" marker-end="url(#arrow-green)"/>

        <!-- Channel Queue -->
        <rect x="258" y="64" width="136" height="72" rx="12" fill="#18181B"/>
        <text x="326" y="84" text-anchor="middle" font-size="9.5" font-weight="800" fill="#34D399">QNX Channel (chid)</text>
        <text x="326" y="100" text-anchor="middle" font-size="8" fill="#E4E4E7">• Non-blocking Pulses</text>
        <text x="326" y="114" text-anchor="middle" font-size="8" fill="#E4E4E7">  (8-bit code + 64-bit val)</text>
        <text x="326" y="127" text-anchor="middle" font-size="8" fill="#FBBF24">• Sync Messages (rcvid&gt;0)</text>

        <path d="M 394 100 L 434 100" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>

        <!-- Single Event Loop Server -->
        <rect x="438" y="42" width="180" height="116" rx="12" fill="#FFFFFF" stroke="#18181B" stroke-width="1.5"/>
        <text x="528" y="61" text-anchor="middle" font-size="9.5" font-weight="800" fill="#18181B">Server Event Loop</text>
        <text x="450" y="79" font-size="8.5" font-family="monospace" fill="#065F46">rcvid = MsgReceive();</text>
        <text x="450" y="96" font-size="8" font-family="monospace" fill="#1E40AF">if (rcvid == 0) → Pulse!</text>
        <text x="450" y="110" font-size="8" fill="#52525B">  switch(pulse.code):</text>
        <text x="450" y="123" font-size="8" fill="#52525B">  MQ / Socket / Timer</text>
        <text x="450" y="140" font-size="8" font-family="monospace" fill="#92400E">else → MsgReply(rcvid);</text>

        <!-- Bottom note -->
        <rect x="22" y="168" width="596" height="26" rx="8" fill="#FEF3C7"/>
        <text x="34" y="185" font-size="8.5" font-weight="700" fill="#92400E">⚡ Hybrid IPC (ADAS/Camera): Dùng POSIX Shared Memory (Zero-Copy Data Plane) + QNX Pulse / MsgSend (Control Plane)!</text>
      </svg>
    `,
    sections: [
      {
        title: "Bài toán Đa hợp Đầu nhận (Multiplexing Dilemma) & 2 chiến lược giải quyết",
        body: "Một tiến trình trung tâm (Hub/Gateway) trên QNX thường phải nhận dữ liệu đồng thời từ nhiều nguồn: POSIX Message Queue (`mq_receive`), TCP/UDP Socket hoặc Serial (`read`/`poll`), Timer và QNX Native Client (`MsgReceive`). Tuy nhiên **1 thread không thể đồng thời block trên 2 hàm chặn khác nhau**!",
        points: [
          "**Chiến lược 1 — Đa luồng phân tách (Multi-Threaded)**: Mỗi kênh 1 thread riêng (Thread 1 chờ `mq_receive`, Thread 2 chờ `MsgReceive`, Thread 3 chờ `poll`). Nhược điểm: phải dùng Mutex/Condvar để đồng bộ dữ liệu chung, tốn RAM stack và dễ deadlock.",
          "**Chiến lược 2 — Single-Threaded Multiplexing qua QNX Pulse (Khuyên dùng!)**: Biến mọi nguồn sự kiện POSIX thành **QNX Pulse (`SIGEV_PULSE`)** đẩy về **1 Channel (`chid`) duy nhất** và chỉ chờ tại 1 vòng lặp **`MsgReceive()`** → không cần mutex nội bộ, cực nhanh và sạch sẽ!"
        ]
      },
      {
        title: "Bản chất QNX Native Message Passing vs QNX Pulse",
        body: "Hiểu rõ khi nào dùng `MsgSend` và khi nào dùng `MsgSendPulse` / `SIGEV_PULSE`:",
        points: [
          "**Message Passing (`MsgSend` / `MsgReceive` / `MsgReply`)**: Đồng bộ (Client bị block cho tới khi Server `MsgReply`), truyền payload lớn trực tiếp từ không gian địa chỉ Client ↔ Server, hỗ trợ **Priority Inheritance** tự động.",
          "**QNX Pulse**: Bất đồng bộ (**Non-blocking** — người gửi không bị chờ, cực kỳ an toàn để Server/ISR báo ngược cho Client mà không bao giờ gây Deadlock vòng lặp!). Payload gọn nhẹ: **8-bit `code`** + **64-bit `value`**. Trong `MsgReceive()`, nhận biết Pulse bằng điều kiện **`rcvid == 0`**.",
          "**Hybrid IPC (Data Plane + Control Plane)**: Cho Camera/LiDAR/Radar tốc độ cao, dùng **POSIX Shared Memory (`shm_open` + `mmap`)** cho dữ liệu lớn (Zero-Copy) kết hợp **QNX Pulse** để thông báo đồng bộ."
        ]
      },
      {
        title: "Xử lý Signal an toàn trong Multi-Threaded QNX (`pthread_sigmask` + `sigwaitinfo`)",
        body: "Async Signal Handler (`sigaction`) rất nguy hiểm trong đa luồng vì có thể cắt ngang thread đang giữ khóa heap/mutex. Chuẩn thực chiến QNX: gọi **`pthread_sigmask(SIG_BLOCK, ...)`** ngay đầu `main()` trước khi tạo worker thread (để mọi thread con kế thừa mask), sau đó tạo **1 thread chuyên biệt** gọi hàm đồng bộ **`sigwaitinfo()`** để xử lý signal an toàn như code thường."
      }
    ],
    code: `// Đăng ký nhận Pulse mỗi khi POSIX Message Queue có tin nhắn (Non-blocking!)
struct sigevent sev;
SIGEV_PULSE_INIT(&sev, coid, SIGEV_PULSE_PRIO_INHERIT, MY_MQ_PULSE_CODE, 0);
mq_notify(mqd, &sev); // ⚠️ Nhớ gọi lại mq_notify() sau khi đã đọc cạn queue!

// Vòng lặp chính duy nhất nhận cả Pulse (rcvid == 0) lẫn Sync Msg (rcvid > 0)
my_msg_t msg;
while (1) {
    rcvid_t rcvid = MsgReceive(chid, &msg, sizeof(msg), NULL);
    if (rcvid == 0) {
        if (msg.pulse.code == MY_MQ_PULSE_CODE) drain_mqueue_and_rearm();
    } else {
        handle_sync_request(&msg);
        MsgReply(rcvid, EOK, &reply, sizeof(reply));
    }
}

// Xử lý Signal an toàn trong Multi-Threaded QNX:
// Mask signal ở main() bằng pthread_sigmask() → tạo 1 thread chuyên biệt gọi sigwaitinfo()!`,
    pitfalls: [
      "`mq_notify()` là **one-shot notification** (chỉ bắn đúng 1 lần khi queue chuyển từ rỗng → có tin nhắn). Nếu bạn quên gọi lại `mq_notify()` trước/sau khi đọc cạn queue (`O_NONBLOCK` tới `EAGAIN`), bạn sẽ không bao giờ nhận được Pulse tiếp theo!",
      "Trong QNX, **Pulse** là non-blocking (sender không bị chặn) nhưng payload cực nhỏ (`8-bit code` + `64-bit value`). Đừng nhồi dữ liệu lớn vào Pulse — hãy ghi dữ liệu vào Shared Memory (`shm_open` + `mmap`) rồi bắn Pulse mang offset/index!",
      "Tránh viết logic phức tạp trong Async Signal Handler (`sigaction`) vì chỉ gọi được async-signal-safe functions. Chuẩn QNX là **block signal trên tất cả các thread** bằng `pthread_sigmask()` rồi chờ đồng bộ bằng `sigwaitinfo()` trên 1 dedicated thread."
    ]
  },
  {
    id: "qnx-hypervisor-devices",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Expert",
    readTime: "5 phút",
    title: "QNX Hypervisor: Kiến trúc qvm, Thực thi vCPU & Ảo hóa Thiết bị",
    subtitle: "Type-1 Microkernel Hypervisor, Trap/Guest Exit, Emulated vs VirtIO vs Pass-through & vdev-shmem",
    tldr: "QNX Hypervisor là **Type-1 Microkernel-based Hypervisor**: mỗi Guest VM (Linux/Android/QNX) chạy dưới sự quản lý của 1 tiến trình `qvm` ở User Space trên QNX Host. 99%+ lệnh của Guest chạy **trực tiếp trên bare-metal CPU** (ARM EL0/EL1); chỉ lệnh đặc quyền/MMIO ảo mới gây **Trap (Guest Exit)** lên EL2/`qvm`.",
    diagram: `
      <svg viewBox="0 0 640 215" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="215" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="24" font-size="11" font-weight="800" fill="#18181B">QNX HYPERVISOR: COCKPIT DOMAIN CONTROLLER ARCHITECTURE</text>

        <!-- Safety Host App -->
        <rect x="22" y="38" width="160" height="84" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="102" y="56" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">Host Safety Apps</text>
        <text x="102" y="71" text-anchor="middle" font-size="8" font-weight="700" fill="#059669">ASIL-B / ASIL-D</text>
        <text x="102" y="87" text-anchor="middle" font-size="8" fill="#047857">• Digital Cluster</text>
        <text x="102" y="100" text-anchor="middle" font-size="8" fill="#047857">• Rear Camera / Chime</text>
        <text x="102" y="113" text-anchor="middle" font-size="8" fill="#047857">• Host Drivers (io-sock)</text>

        <!-- Guest VM 1: Android / Linux -->
        <rect x="196" y="38" width="210" height="84" rx="12" fill="#FFFFFF" stroke="#18181B" stroke-width="1.5"/>
        <text x="301" y="56" text-anchor="middle" font-size="9.5" font-weight="800" fill="#18181B">qvm Process #1 (Linux / AAOS)</text>
        <text x="301" y="71" text-anchor="middle" font-size="8" font-weight="700" fill="#71717A">QM Guest (EL0/EL1 Bare-Metal)</text>
        <text x="301" y="87" text-anchor="middle" font-size="8" fill="#3F3F46">• vCPU Threads (QNX Scheduler)</text>
        <text x="301" y="100" text-anchor="middle" font-size="8" fill="#2563EB" font-weight="700">• VirtIO (vdev-virtio-*) + vdev-shmem</text>
        <text x="301" y="113" text-anchor="middle" font-size="8" fill="#059669" font-weight="700">• GPU / USB Pass-through (SMMU)</text>

        <!-- Guest VM 2: QNX Guest -->
        <rect x="420" y="38" width="198" height="84" rx="12" fill="#EFF6FF" stroke="#60A5FA"/>
        <text x="519" y="56" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E40AF">qvm Process #2 (QNX Guest)</text>
        <text x="519" y="71" text-anchor="middle" font-size="8" font-weight="700" fill="#2563EB">ADAS / Telemetry VM</text>
        <text x="519" y="87" text-anchor="middle" font-size="8" fill="#1E3A8A">• Inter-VM: vdev-shmem</text>
        <text x="519" y="100" text-anchor="middle" font-size="8" fill="#1E3A8A">  (Zero-Copy + Virtual IRQ)</text>
        <text x="519" y="113" text-anchor="middle" font-size="8" fill="#1E3A8A">• VirtIO-Net (TCP/IP)</text>

        <!-- Inter-VM arrow -->
        <path d="M 406 80 L 418 80" stroke="#059669" stroke-width="2"/>

        <!-- QNX Hypervisor Microkernel (EL2) -->
        <rect x="22" y="132" width="596" height="36" rx="10" fill="#18181B"/>
        <text x="320" y="154" text-anchor="middle" font-size="9.5" font-weight="800" fill="#34D399">QNX Hypervisor Microkernel (procnto-smp-instr + EL2 / Intel VT-x + ARM Stage-2 Page Tables)</text>

        <!-- Hardware SoC -->
        <rect x="22" y="175" width="596" height="28" rx="8" fill="#E4E4E7"/>
        <text x="320" y="193" text-anchor="middle" font-size="8.5" font-weight="800" fill="#3F3F46">Automotive SoC (Snapdragon Cockpit / R-Car / i.MX8) — Multi-Core CPU + IOMMU/SMMU + Physical Peripherals</text>
      </svg>
    `,
    sections: [
      {
        title: "Kiến trúc Type-1 Microkernel Hypervisor & Tiến trình `qvm`",
        body: "Trong xe hơi hiện đại (Cockpit Domain Controller), QNX Hypervisor hợp nhất **Digital Instrument Cluster (ASIL-B/D trên QNX Host)** và **Infotainment IVI (QM trên Android/Linux Guest)** lên chung 1 SoC duy nhất (Snapdragon Cockpit, R-Car, i.MX8):",
        points: [
          "**Khác hoàn toàn Machine Emulator (QEMU)**: Emulator dịch phần mềm từng lệnh CPU (chậm 10–1000x). QNX Hypervisor cho **99%+ lệnh của Guest chạy trực tiếp trên bare-metal CPU** ở chế độ Guest (ARM EL0/EL1) nhờ phần cứng ảo hóa (**ARM EL2 + Stage-2 Page Tables** hoặc **Intel VT-x/EPT**).",
          "**Mỗi Guest VM = 1 tiến trình `qvm` User Space**: Mọi vCPU của Guest thực chất là các **QNX Thread** được Microkernel lập lịch trực tiếp — hưởng trọn khả năng cô lập MMU và lập lịch thời gian thực của QNX.",
          "**Chu trình Trap (Guest Exit → Handle → VM-Entry)**: Chỉ khi Guest chạm lệnh đặc quyền, truy cập thanh ghi ảo hoặc MMIO ảo mới xảy ra **Guest Exit** nhảy lên EL2/`qvm` xử lý. Tối ưu hiệu năng Hypervisor đồng nghĩa với việc **giảm thiểu số lần Trap**."
        ]
      },
      {
        title: "Phân loại 3 Cơ chế Ảo hóa Thiết bị (Emulated vs VirtIO vs Pass-through)",
        body: "Cách bạn cấu hình I/O cho Guest trong file `.qvmconf` quyết định trực tiếp hiệu năng và độ an toàn FFI:",
        table: {
          headers: ["Loại thiết bị", "Driver trong Guest", "Tốc độ & Trap", "Chia sẻ nhiều VM?"],
          rows: [
            ["**Emulated (`vdev-*`)**", "Driver gốc (Unmodified)", "Chậm (Trap từng lệnh đọc/ghi thanh ghi)", "Có (qua phần mềm Host)"],
            ["**Para-virtualized (`VirtIO`)**", "Driver VirtIO (Aware)", "Rất nhanh (gom batch qua Virtqueue Ring)", "Có — chuẩn cho NIC, Block, Audio, GPU"],
            ["**Pass-through (`pass`)**", "Driver phần cứng gốc", "Nhanh nhất (~100% Bare-Metal, gần 0 Trap)", "Không (độc quyền 1 VM) — **Bắt buộc SMMU!**"]
          ]
        }
      },
      {
        title: "Giao tiếp Liên phân vùng (Guest↔Guest & Guest↔Host) & Điểm đen Real-Time",
        body: "QNX Hypervisor cung cấp 2 kênh chuẩn: **`vdev-shmem`** (Zero-Copy Shared Memory + **Virtual Interrupt Notifications** cho luồng dữ liệu lớn Camera/ADAS) và **`VirtIO-Net`** (ngăn xếp TCP/IP chuẩn qua `io-sock` cho Control Plane / SOME-IP / Internet).",
        points: [
          "**Spinlock Holder Preemption**: Nếu vCPU 1 của Linux Guest đang giữ spinlock mà bị QNX Host preempt, vCPU 2 sẽ quay vòng đốt CPU chờ vô ích → giải quyết bằng **CPU Clustering / Core Pinning** và **Compressed Priorities**.",
          "**An toàn DMA với Pass-through**: Luôn bật **IOMMU / ARM SMMU** cho thiết bị Pass-through để phần cứng chặn mọi lệnh DMA từ Guest Linux tràn sang vùng RAM của QNX Host (ASIL)."
        ]
      }
    ],
    code: `# Cấu hình QNX Hypervisor VM (*.qvmconf) — kết hợp Pass-through, VirtIO & vdev-shmem
system my_linux_ivi
ram 0x80000000,0x40000000           # Cấp 1GB Typed Memory riêng biệt
vcpu 4                              # 4 vCPU threads chạy trên QNX Scheduler

# 1. Para-virtualized Network (VirtIO — hiệu năng cao, chia sẻ NIC vật lý qua Host)
vdev virtio-net loc 0x1c0c0000 intr gic:42 peer /dev/io-sock

# 2. Zero-Copy Shared Memory giữa Guest ↔ Guest / Host (kèm Virtual IRQ!)
vdev shmem loc 0x1c100000 intr gic:45 name /ivm_camera_ring size 0x400000

# 3. Pass-through thiết bị vật lý (độ trễ gần như 0, bắt buộc dùng SMMU để cô lập DMA!)
pass loc 0xfe200000,0x1000 intr gic:55`,
    pitfalls: [
      "So sánh 3 loại thiết bị ảo hóa: **Emulated (`vdev-*`)** dùng driver gốc của Guest nhưng Trap-and-Emulate từng thanh ghi nên chậm; **Para-virtualized (`VirtIO`)** dùng Virtqueue ring buffer giảm thiểu Trap, chia sẻ tốt giữa nhiều VM; **Pass-through** nhanh nhất (gần bare-metal) nhưng độc quyền 1 VM và **bắt buộc phải có IOMMU/SMMU** để chặn Guest DMA trái phép vào RAM của Host!",
      "**Spinlock Holder Preemption** là điểm đen hiệu năng trên Hypervisor: nếu vCPU 1 của Guest đang giữ spinlock nhưng bị QNX Host preempt, vCPU 2 sẽ quay vòng vô ích đốt CPU. Giải pháp: **CPU Clustering / Core Pinning** (gán riêng CPU core cho các vCPU quan trọng) và dùng **Compressed Priorities**.",
      "Với `vdev-shmem`, dữ liệu đi theo **Zero-Copy Data Plane**, còn phía Linux Guest dùng UIO/IVSHMEM driver hoặc custom kernel module để `mmap` và nhận **Virtual Interrupt** mỗi khi QNX Host/Guest ghi frame mới."
    ]
  }
];
