// ============================================================================
// DATA MODULE 4: SYSTEM ARCHITECTURE, UML DIAGRAMS, IPC & DEBUGGING
// ============================================================================
window.TOPICS_SYSTEMS = [
  {
    id: "sys-uml-diagrams-guide",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    readTime: "8 phút",
    title: "Các loại UML Diagram & Khi nào nên chọn? (Chuẩn ASPICE / Embedded C++)",
    subtitle: "Phân loại Structural vs Behavioral, ý nghĩa từng loại mũi tên, và ma trận chọn sơ đồ cho SWE.2 / SWE.3",
    tldr: "UML (Unified Modeling Language) chia làm 2 nhánh lớn: **Structural (Cấu trúc tĩnh — Hệ thống gồm những gì?)** và **Behavioral (Hành vi động — Hệ thống chạy ra sao theo thời gian?)**. Trong Embedded/Automotive (ASPICE SWE.2 & SWE.3), 7 sơ đồ quan trọng nhất là: **Component, Deployment, Class, Sequence, State Machine, Activity, và Timing Diagram**.",
    diagram: `
      <svg viewBox="0 0 640 230" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="230" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="24" font-size="11" font-weight="800" fill="#18181B">UML 2.5 TAXONOMY — CHỌN ĐÚNG SƠ ĐỒ CHO ĐÚNG BÀI TOÁN</text>

        <!-- Left Branch: Structural -->
        <rect x="20" y="38" width="292" height="176" rx="14" fill="#FFFFFF" stroke="#18181B" stroke-width="1.5"/>
        <rect x="20" y="38" width="292" height="28" rx="14" fill="#18181B"/>
        <text x="166" y="56" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF">1. STRUCTURAL (CẤU TRÚC TĨNH — "WHAT")</text>

        <text x="32" y="84" font-size="9" font-weight="800" fill="#065F46">• Class Diagram</text>
        <text x="135" y="84" font-size="8.5" fill="#52525B">Thiết kế OOP C++, HAL, Interface (SWE.3)</text>

        <text x="32" y="106" font-size="9" font-weight="800" fill="#065F46">• Component</text>
        <text x="135" y="106" font-size="8.5" fill="#52525B">Kiến trúc SWC, Process, Port/IPC (SWE.2)</text>

        <text x="32" y="128" font-size="9" font-weight="800" fill="#065F46">• Deployment</text>
        <text x="135" y="128" font-size="8.5" fill="#52525B">Ánh xạ SW lên ECU/SoC/VM/Hypervisor</text>

        <text x="32" y="150" font-size="9" font-weight="800" fill="#18181B">• Package</text>
        <text x="135" y="150" font-size="8.5" fill="#52525B">Tổ chức thư mục, Layer, Namespace, Lib</text>

        <text x="32" y="172" font-size="9" font-weight="800" fill="#18181B">• Composite</text>
        <text x="135" y="172" font-size="8.5" fill="#52525B">Cấu trúc nội bộ 1 Component + Ports</text>

        <text x="32" y="194" font-size="9" font-weight="800" fill="#71717A">• Object</text>
        <text x="135" y="194" font-size="8.5" fill="#71717A">Ảnh chụp (snapshot) giá trị lúc runtime</text>

        <!-- Right Branch: Behavioral -->
        <rect x="328" y="38" width="292" height="176" rx="14" fill="#FFFFFF" stroke="#059669" stroke-width="1.5"/>
        <rect x="328" y="38" width="292" height="28" rx="14" fill="#059669"/>
        <text x="474" y="56" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF">2. BEHAVIORAL (HÀNH VI ĐỘNG — "HOW/WHEN")</text>

        <text x="340" y="84" font-size="9" font-weight="800" fill="#1E40AF">• Sequence</text>
        <text x="442" y="84" font-size="8.5" fill="#52525B">Thứ tự gọi hàm/IPC/SOME-IP/UDS theo TG</text>

        <text x="340" y="106" font-size="9" font-weight="800" fill="#1E40AF">• State Machine</text>
        <text x="442" y="106" font-size="8.5" fill="#52525B">Vòng đời ECU, Power Mode, ADAS, CAN</text>

        <text x="340" y="128" font-size="9" font-weight="800" fill="#1E40AF">• Activity</text>
        <text x="442" y="128" font-size="8.5" fill="#52525B">Luồng thuật toán, Boot, OTA, Fork/Join</text>

        <text x="340" y="150" font-size="9" font-weight="800" fill="#18181B">• Use Case</text>
        <text x="442" y="150" font-size="8.5" fill="#52525B">Yêu cầu chức năng: Actor ↔ Hệ thống</text>

        <text x="340" y="172" font-size="9" font-weight="800" fill="#18181B">• Timing</text>
        <text x="442" y="172" font-size="8.5" fill="#52525B">Ràng buộc deadline RTOS, Bus timing (ms)</text>

        <text x="340" y="194" font-size="9" font-weight="800" fill="#71717A">• Communication</text>
        <text x="442" y="194" font-size="8.5" fill="#71717A">Nhấn mạnh liên kết mạng lưới giữa objects</text>
      </svg>
    `,
    sections: [
      {
        title: "Nhóm 1: Structural Diagrams — Mô tả kiến trúc tĩnh của hệ thống",
        body: "Dùng khi bạn muốn trả lời câu hỏi: *Hệ thống gồm những khối nào, quan hệ sở hữu/phụ thuộc ra sao, và code được triển khai lên phần cứng nào?*",
        points: [
          "**Class Diagram (Sơ đồ lớp)**: Mô tả class, struct, interface, thuộc tính, phương thức và mối quan hệ giữa chúng. **Khi nào chọn**: Thiết kế chi tiết (ASPICE **SWE.3**), thiết kế HAL/Driver OOP trong C++, review Design Patterns (Strategy, Observer, State, Factory).",
          "**Component Diagram (Sơ đồ thành phần)**: Mô tả các module phần mềm lớn (AUTOSAR SWC, Linux daemon, QNX Resource Manager, `.so` library) giao tiếp qua **Provided Interface** (hình tròn — lollipop) và **Required Interface** (hình bán nguyệt — socket). **Khi nào chọn**: Thiết kế kiến trúc phần mềm (**SWE.2**), phân chia trách nhiệm giữa các team.",
          "**Deployment Diagram (Sơ đồ triển khai)**: Mô tả phần cứng vật lý (**Node**: SoC, MCU, Safety Island, Cloud) và môi trường chạy (**Execution Environment**: QNX Host, Linux Guest VM, Classic RTOS) chứa các **Artifact** (binary, `.dtb`, container) kết nối qua CAN/Ethernet/PCIe. **Khi nào chọn**: Kiến trúc hệ thống Cockpit/ADAS đa lõi, giải trình FFI/Hypervisor.",
          "**Package Diagram**: Gom nhóm các class/component thành tầng (Layer: App / Middleware / HAL / BSP) để kiểm soát **Dependency Direction** (chống phụ thuộc vòng tròn — Circular Dependency)."
        ]
      },
      {
        title: "Nhóm 2: Behavioral Diagrams — Mô tả hành vi động & tương tác theo thời gian",
        body: "Dùng khi bạn muốn trả lời câu hỏi: *Khi có sự kiện xảy ra (ngắt phần cứng, gói tin CAN, lỗi mất kết nối), hệ thống phản ứng theo trình tự nào và chuyển trạng thái ra sao?*",
        points: [
          "**Sequence Diagram (Sơ đồ tuần tự)**: Trục ngang là các đối tượng/process (Lifeline), trục dọc là thời gian từ trên xuống dưới. Thể hiện rõ lời gọi **Synchronous** (mũi tên đặc `─▶`), **Asynchronous** (mũi tên mở `─>`), **Return** (nét đứt `┄>`), và các khung điều kiện `alt` (if/else), `opt`, `loop`, `par` (song song). **Khi nào chọn**: Mô tả giao thức bắt tay (SOME/IP-SD, UDS Flash `0x10→0x27→0x34→0x36`, QNX `open()` 2 pha, IPC giữa các process).",
          "**State Machine Diagram (Sơ đồ trạng thái)**: Mô tả các trạng thái rời rạc của 1 thực thể, **Event** kích hoạt chuyển trạng thái, **[Guard]** (điều kiện boolean), và **Action** (`entry /`, `do /`, `exit /`). Hỗ trợ Composite State (trạng thái lồng nhau). **Khi nào chọn**: Quản lý Power Mode (Sleep/Wakeup/Run/Shutdown), CAN Bus-Off Recovery, ADAS Feature State (Standby → Active → Override → Fault), UDS Diagnostic Sessions.",
          "**Activity Diagram (Sơ đồ hoạt động)**: Giống Flowchart nâng cao, hỗ trợ **Fork/Join** (tách/gộp luồng song song đa luồng) và **Swimlanes** (phân làn xem module/thread nào thực hiện bước nào). **Khi nào chọn**: Quy trình Boot hệ thống, luồng OTA Update A/B Partition có rollback, thuật toán xử lý phức tạp có nhánh song song.",
          "**Timing Diagram (Sơ đồ thời gian)**: Trục ngang là thời gian tuyệt đối (`ms`/`µs`), trục dọc là trạng thái của từng task/tín hiệu. **Khi nào chọn**: Chứng minh ràng buộc **Hard Real-Time** (ví dụ: Rear-View Camera phải hiển thị `< 2000ms`, CAN Watchdog timeout `50ms`, hoặc vẽ Priority Inversion).",
          "**Use Case Diagram**: Chỉ dùng ở giai đoạn phân tích yêu cầu (SYS.2 / SWE.1) để thống nhất phạm vi tính năng với khách hàng/PM (Actor ↔ Use Case, `<<include>>` bắt buộc vs `<<extend>>` tùy chọn). KHÔNG dùng để thiết kế kỹ thuật sâu."
        ]
      },
      {
        title: "Phân biệt 6 loại mũi tên kinh điển trong Class Diagram (Rất hay hỏi phỏng vấn!)",
        body: "Kỹ sư Senior phải đọc và vẽ chính xác 6 quan hệ trong Class Diagram để tránh hiểu sai về **vòng đời bộ nhớ (ownership)** trong C++:",
        table: {
          headers: ["Quan hệ", "Ký hiệu mũi tên", "Ánh xạ sang C++ thực tế", "Vòng đời (Ownership)"],
          rows: [
            ["**Inheritance** (Kế thừa)", "Đường liền + Tam giác rỗng `──▷`", "`class CanFd : public CanBase`", "Quan hệ IS-A (tái sử dụng code + interface)"],
            ["**Realization** (Thực thi)", "Đường đứt + Tam giác rỗng `┄┄▷`", "`class SocketCan : public ICanDriver`", "Implement Pure Virtual Interface (`= 0`)"],
            ["**Composition** (Hợp thành)", "Hình thoi ĐEN `◆───`", "Member by value hoặc `std::unique_ptr<T>`", "**Sở hữu chặt**: Cha chết → Con chết theo!"],
            ["**Aggregation** (Tập hợp)", "Hình thoi TRẮNG `◇───`", "Raw pointer `T*`, `T&`, hoặc `std::shared_ptr<T>`", "**Sở hữu lỏng**: Cha chết → Con vẫn sống độc lập"],
            ["**Association** (Liên kết)", "Đường liền `───>`", "Lưu con trỏ/tham chiếu để gọi nhau lâu dài", "Biết đến nhau ở mức thuộc tính class"],
            ["**Dependency** (Phụ thuộc)", "Đường đứt `┄┄┄>`", "Truyền tham số hàm `void send(const Frame&)`", "Phụ thuộc tạm thời trong thân hàm (yếu nhất)"]
          ]
        }
      },
      {
        title: "Quy tắc chọn nhanh theo chuẩn Automotive ASPICE (V-Model)",
        body: "Trong thực tế đi làm Automotive (Bosch, LG, VinFast, Continental, Qualcomm...), bạn không vẽ hết 14 loại UML mà chỉ chọn bộ 4–5 sơ đồ có giá trị cao nhất:",
        points: [
          "**Giai đoạn SWE.1 (Software Requirements)**: Dùng **Use Case Diagram** để khoanh vùng chức năng và Actor bên ngoài.",
          "**Giai đoạn SWE.2 (Software Architectural Design)**: Dùng **Component Diagram** (Static View), **Deployment Diagram** (Hardware-Software Mapping), và **Sequence Diagram** (Dynamic View giữa các Component/IPC).",
          "**Giai đoạn SWE.3 (Software Detailed Design)**: Dùng **Class Diagram** (cấu trúc lớp C++), **State Machine Diagram** (logic trạng thái nội bộ), và **Activity Diagram** (thuật toán xử lý phức tạp)."
        ]
      }
    ],
    code: `// Ví dụ ánh xạ trực tiếp từ Class Diagram sang Modern C++:
class ICanDriver { // <<interface>>
public:
    virtual ~ICanDriver() = default;
    virtual bool send(const CanFrame& f) = 0; // Dependency (┄┄>) tới CanFrame
};

class SocketCanDriver : public ICanDriver { // Realization (┄┄▷)
    bool send(const CanFrame& f) override { return true; }
};

class EcuController {
    std::unique_ptr<RingBuffer> rxBuf_; // Composition (◆──): Ecu chết -> rxBuf_ chết
    ICanDriver*                 bus_;   // Aggregation (◇──): bus_ sống độc lập bên ngoài
public:
    explicit EcuController(ICanDriver* bus)
        : rxBuf_(std::make_unique<RingBuffer>()), bus_(bus) {}
};`,
    pitfalls: [
      "Nhầm lẫn giữa **Composition (`◆`)** và **Aggregation (`◇`)**: Trong C++, Composition tương ứng member trực tiếp hoặc `std::unique_ptr` (toàn quyền vòng đời); Aggregation là non-owning pointer/reference (`T*`, `T&`) hoặc `std::shared_ptr` dùng chung.",
      "Nhồi nhét quá nhiều logic `if/else` vào **Sequence Diagram** thay vì chuyển sang **Activity Diagram** hoặc **State Machine Diagram** — Sequence chỉ nên tập trung vào *giao tiếp giữa các thành phần*, không nên vẽ chi tiết thuật toán bên trong 1 hàm.",
      "Trong **State Machine**, luôn nhớ vẽ trạng thái **Fault / Safe State** và xử lý sự kiện bất ngờ (Unexpected Event) — đây là tiêu chí bắt buộc khi review ISO 26262 / ASPICE."
    ]
  },
  {
    id: "sys-ipc-epoll",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    readTime: "6 phút",
    title: "Linux IPC Architecture & High-Performance I/O (epoll)",
    subtitle: "Shared Memory + Futex, Unix Domain Socket, D-Bus, Binder, vsomeip & Reactor Pattern",
    tldr: "Chọn IPC đúng quyết định hiệu năng toàn hệ thống: **Shared Memory (`shm_open`/`memfd`) + Lock-free Ring Buffer** cho dữ liệu lớn/latency cực thấp (Camera/Lidar/ADAS); **Unix Domain Socket / vsomeip** cho RPC giữa các microservice; **D-Bus** chỉ dùng cho control plane tần suất thấp (Settings/HMI).",
    diagram: `
      <svg viewBox="0 0 640 190" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="190" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">ZERO-COPY IPC &amp; EPOLL EVENT LOOP (REACTOR PATTERN)</text>

        <!-- Process A -->
        <rect x="22" y="42" width="150" height="84" rx="12" fill="#18181B"/>
        <text x="97" y="62" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF">Process A (Sensor)</text>
        <text x="97" y="80" text-anchor="middle" font-size="8.5" fill="#34D399">1. Write Frame to SHM</text>
        <text x="97" y="96" text-anchor="middle" font-size="8.5" fill="#60A5FA">2. Signal eventfd / futex</text>
        <text x="97" y="114" text-anchor="middle" font-size="8" fill="#A1A1AA">0 Kernel Data Copies!</text>

        <!-- Shared Memory -->
        <rect x="218" y="42" width="194" height="84" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="315" y="62" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">POSIX Shared Memory (/dev/shm)</text>
        <rect x="234" y="72" width="162" height="22" rx="5" fill="#FFFFFF" stroke="#A7F3D0"/>
        <text x="315" y="87" text-anchor="middle" font-size="8.5" font-weight="700" fill="#18181B">SPSC Lock-Free Ring Buffer</text>
        <text x="315" y="112" text-anchor="middle" font-size="8" fill="#047857">Mapped trực tiếp vào VA của cả A &amp; B</text>

        <path d="M 172 84 L 214 84" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>
        <path d="M 412 84 L 454 84" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>

        <!-- Process B -->
        <rect x="458" y="42" width="160" height="84" rx="12" fill="#FFFFFF" stroke="#D4D4D8" stroke-width="1.5"/>
        <text x="538" y="62" text-anchor="middle" font-size="9.5" font-weight="800" fill="#18181B">Process B (App / HMI)</text>
        <text x="538" y="80" text-anchor="middle" font-size="8.5" fill="#52525B">epoll_wait(epfd, ...)</text>
        <text x="538" y="96" text-anchor="middle" font-size="8.5" fill="#059669" font-weight="700">O(1) Wakeup on fd ready</text>
        <text x="538" y="114" text-anchor="middle" font-size="8" fill="#71717A">Read directly from SHM</text>

        <!-- Bottom note -->
        <rect x="22" y="140" width="596" height="36" rx="8" fill="#F4F4F5"/>
        <text x="34" y="156" font-size="8.5" font-weight="700" fill="#18181B">📊 Latency thực tế (SoC ARM64): SHM+Futex (~1–3 µs) &lt; Unix Socket (~15–30 µs) &lt; Binder (~40–80 µs) &lt; D-Bus (~150–400 µs)</text>
        <text x="34" y="169" font-size="8.5" fill="#52525B">• Dùng epoll (thay select/poll) + timerfd + signalfd + eventfd để gom MỌI sự kiện vào 1 single-threaded Event Loop không cần lock!</text>
      </svg>
    `,
    sections: [
      {
        title: "Bản chất các cơ chế IPC & Tại sao số lần Copy quyết định hiệu năng",
        body: "Mỗi tiến trình Linux có Không gian địa chỉ ảo (Virtual Address Space) tách biệt bởi MMU. Để truyền dữ liệu từ Process A sang Process B, hầu hết IPC truyền thống phải copy 2 lần (`User A → Kernel Buffer → User B`).",
        points: [
          "**Shared Memory (`shm_open` / `memfd_create` + `mmap`)**: Kernel ánh xạ cùng các trang RAM vật lý vào bảng trang của cả A và B → **0 lần copy (Zero-Copy)**. Tuy nhiên Shared Memory KHÔNG có cơ chế thông báo sẵn, nên phải đi kèm **Event Notification** (`eventfd`, `futex`, `POSIX Semaphore`, hoặc `Unix Socket`) để báo cho bên kia biết có dữ liệu mới.",
          "**Unix Domain Socket (`AF_UNIX`)**: Giao tiếp hoàn toàn trong RAM của kernel (bỏ qua TCP/IP stack), hỗ trợ chế độ `SOCK_STREAM` hoặc `SOCK_SEQPACKET` (giữ ranh giới bản tin). Điểm ăn tiền nhất: hỗ trợ **truyền File Descriptor** giữa các process qua `sendmsg()` với cờ `SCM_RIGHTS` (cốt lõi của Wayland & truyền `DMA-BUF fd`).",
          "**Android Binder (AAOS)**: Dùng driver kernel `/dev/binder` kết hợp `mmap` vùng nhớ nhận → chỉ tốn **1 lần copy** (`User A → Kernel/User B mapped buffer`), đồng thời gắn sẵn UID/PID của người gửi để kiểm tra bảo mật.",
          "**D-Bus**: Kiến trúc Broker (`dbus-daemon` đứng giữa) nên 1 bản tin tốn tới **4 lần copy** + chi phí serialize/deserialize → chỉ phù hợp cho tín hiệu điều khiển tần suất thấp (Settings, Bluetooth, Systemd)."
        ]
      },
      {
        title: "Cơ chế I/O Multiplexing: select vs poll vs epoll (LT vs ET)",
        body: "Thay vì tạo hàng chục thread blocking tốn RAM stack và mutex contention, mô hình **Reactor Pattern** dùng 1 thread duy nhất theo dõi hàng trăm File Descriptor (SocketCAN, TCP, Timer, Signal, EventFD):",
        points: [
          "**`select()`**: Dùng bitmask `fd_set` giới hạn cứng **1024 fds** (`FD_SETSIZE`). Mỗi lần gọi phải copy toàn bộ bitmask từ User xuống Kernel và Kernel duyệt tuyến tính O(N).",
          "**`poll()`**: Dùng mảng `struct pollfd` nên bỏ giới hạn 1024, nhưng vẫn copy mảng và duyệt O(N) mỗi lần gọi.",
          "**`epoll`**: Lưu tập fd bằng **Red-Black Tree** ngay trong kernel (`epoll_ctl`), khi phần cứng/socket có dữ liệu, callback kernel đẩy fd vào **Ready List** → `epoll_wait()` chỉ trả về đúng các fd sẵn sàng trong **O(1)**.",
          "**Level-Triggered (LT - mặc định)** vs **Edge-Triggered (`EPOLLET`)**: LT tiếp tục đánh thức `epoll_wait` chừng nào buffer còn dữ liệu chưa đọc hết (an toàn, dễ code). ET chỉ đánh thức **đúng 1 lần** khi buffer chuyển trạng thái rỗng → có dữ liệu; bắt buộc phải dùng `O_NONBLOCK` và đọc trong vòng lặp `while` tới khi gặp `EAGAIN`."
        ]
      },
      {
        title: "Biến mọi thứ trong Linux thành File Descriptor (Unified Event Loop)",
        body: "Sức mạnh của Embedded Linux nằm ở việc bạn có thể gom mọi nguồn sự kiện vào chung một `epoll_wait()` mà không cần tạo nhiều thread:",
        points: [
          "**`timerfd_create()`**: Tạo bộ định thời định kỳ (vd: gửi CAN heartbeat mỗi 10ms) dưới dạng 1 fd.",
          "**`signalfd()`**: Bắt tín hiệu `SIGTERM`/`SIGINT` đồng bộ qua fd thay vì viết async signal handler nguy hiểm.",
          "**`eventfd()`**: Kênh báo hiệu cực nhẹ (chỉ là 1 biến đếm 64-bit trong kernel) để đánh thức `epoll_wait` từ thread khác hoặc sau khi ghi xong Shared Memory."
        ]
      }
    ],
    code: `// Single-threaded Reactor dùng epoll + timerfd + socketCAN (Zero Mutex!)
int epfd = ::epoll_create1(EPOLL_CLOEXEC);
struct epoll_event ev{};
ev.events = EPOLLIN;          // Level-Triggered (hoặc EPOLLET + O_NONBLOCK cho Edge-Triggered)
ev.data.fd = can_sock;
::epoll_ctl(epfd, EPOLL_CTL_ADD, can_sock, &ev);

struct epoll_event events[16];
while (running) {
    int n = ::epoll_wait(epfd, events, 16, -1);
    for (int i = 0; i < n; ++i) {
        if (events[i].data.fd == can_sock)   handleCanRx();
        else if (events[i].data.fd == tfd)   handlePeriodicTimer();
    }
}`,
    pitfalls: [
      "`epoll` chế độ **Edge-Triggered (`EPOLLET`)** bắt buộc phải dùng non-blocking fd (`O_NONBLOCK`) và đọc/ghi trong vòng lặp `while` cho tới khi gặp `EAGAIN/EWOULDBLOCK` — nếu không bạn sẽ bị mất sự kiện (hang vĩnh viễn)!",
      "Nếu Process A giữ POSIX mutex đặt trong Shared Memory rồi bị `kill -9` (crash), Process B sẽ bị deadlock vĩnh viễn trừ khi cấu hình `PTHREAD_MUTEX_ROBUST` và xử lý mã `EOWNERDEAD` + `pthread_mutex_consistent()`.",
      "Truyền File Descriptor (như `DMA-BUF fd` hoặc `memfd`) giữa 2 process qua Unix Domain Socket bằng `sendmsg` với `SCM_RIGHTS` — đây là nền tảng của Wayland và Android Binder/Gralloc."
    ]
  },
  {
    id: "sys-debugging-profiling",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Expert",
    readTime: "6 phút",
    title: "Crash Forensics, Sanitizers & Linux Performance Profiling",
    subtitle: "GDB / Core Dump, ASan / TSan / UBSan, perf FlameGraph, strace, ftrace & Memory Leak",
    tldr: "Kỹ sư Senior khác Junior ở tốc độ cô lập root cause: **Crash (SIGSEGV/SIGABRT)** → Core Dump + GDB (`bt full`, `info threads`); **Memory/Race bug** → ASan/TSan lúc test; **CPU spike** → `perf record` + FlameGraph; **Syscall/Hang** → `strace -f -T` / `ftrace`.",
    diagram: `
      <svg viewBox="0 0 640 180" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="180" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">EMBEDDED LINUX DEBUGGING DECISION MATRIX</text>

        <rect x="22" y="40" width="142" height="122" rx="12" fill="#FEF2F2" stroke="#FCA5A5"/>
        <text x="34" y="60" font-size="9.5" font-weight="800" fill="#991B1B">1. Crash / SIGSEGV</text>
        <text x="34" y="78" font-size="8.5" fill="#7F1D1D">• ulimit -c unlimited</text>
        <text x="34" y="93" font-size="8.5" fill="#7F1D1D">• gdb app core.dump</text>
        <text x="34" y="108" font-size="8.5" fill="#7F1D1D">• thread apply all bt</text>
        <text x="34" y="123" font-size="8.5" fill="#7F1D1D">• addr2line -e app</text>
        <text x="34" y="148" font-size="8" font-weight="700" fill="#DC2626">Root: Null / UAF / OOB</text>

        <rect x="174" y="40" width="142" height="122" rx="12" fill="#FEF3C7" stroke="#FCD34D"/>
        <text x="186" y="60" font-size="9.5" font-weight="800" fill="#92400E">2. Leak / Data Race</text>
        <text x="186" y="78" font-size="8.5" fill="#78350F">• -fsanitize=address</text>
        <text x="186" y="93" font-size="8.5" fill="#78350F">• -fsanitize=thread</text>
        <text x="186" y="108" font-size="8.5" fill="#78350F">• -fsanitize=undefined</text>
        <text x="186" y="123" font-size="8.5" fill="#78350F">• valgrind / heaptrack</text>
        <text x="186" y="148" font-size="8" font-weight="700" fill="#D97706">Catch bugs in CI!</text>

        <rect x="326" y="40" width="142" height="122" rx="12" fill="#EFF6FF" stroke="#93C5FD"/>
        <text x="338" y="60" font-size="9.5" font-weight="800" fill="#1E40AF">3. CPU / Latency</text>
        <text x="338" y="78" font-size="8.5" fill="#1E3A8A">• perf top -p &lt;PID&gt;</text>
        <text x="338" y="93" font-size="8.5" fill="#1E3A8A">• perf record -g</text>
        <text x="338" y="108" font-size="8.5" fill="#1E3A8A">• ftrace / trace-cmd</text>
        <text x="338" y="123" font-size="8.5" fill="#1E3A8A">• FlameGraph SVG</text>
        <text x="338" y="148" font-size="8" font-weight="700" fill="#2563EB">Hardware PMU events</text>

        <rect x="478" y="40" width="140" height="122" rx="12" fill="#18181B"/>
        <text x="490" y="60" font-size="9.5" font-weight="800" fill="#FFFFFF">4. Deadlock / Hang</text>
        <text x="490" y="78" font-size="8.5" fill="#D4D4D8">• gdb -p &lt;PID&gt;</text>
        <text x="490" y="93" font-size="8.5" fill="#D4D4D8">• strace -f -p &lt;PID&gt;</text>
        <text x="490" y="108" font-size="8.5" fill="#D4D4D8">• /proc/&lt;pid&gt;/wchan</text>
        <text x="490" y="123" font-size="8.5" fill="#D4D4D8">• /proc/&lt;pid&gt;/fd</text>
        <text x="490" y="148" font-size="8" font-weight="700" fill="#34D399">Check futex / D-state</text>
      </svg>
    `,
    sections: [
      {
        title: "Phân tích Crash trên hiện trường (Core Dump & Cross-GDB)",
        body: "Binary chạy trên xe thường bị `strip` hết debug symbol để tiết kiệm Flash. Để phân tích được file `core.dump` thu về từ xe:",
        points: [
          "**Build-ID Matching**: Khi biên dịch trên Yocto/CI, mỗi binary `.elf` có 1 mã hash duy nhất (`readelf -n app | grep Build ID`). Gói `-dbg` giữ nguyên symbol khớp với Build-ID này trên máy Host.",
          "**Phân tích Post-mortem**: Mở `gdb-multiarch`, trỏ `set sysroot` vào sysroot của target, nạp binary bản unstripped + file `core`, rồi chạy `bt full` (xem giá trị biến cục bộ từng stack frame), `info threads`, và `info registers`.",
          "**Phân biệt tín hiệu Crash**: `SIGSEGV` (truy cập vùng nhớ trái phép / Null / Use-After-Free), `SIGBUS` (unaligned memory access hoặc lỗi `mmap` vượt kích thước file), `SIGABRT` (gọi `std::abort()`, `assert()` fail, hoặc `std::terminate()` do uncaught exception / double free phát hiện bởi glibc)."
        ]
      },
      {
        title: "Bộ 3 Sanitizers (Compiler Instrumentation) vs Valgrind",
        body: "Thay vì đợi crash ngẫu nhiên ngoài thực tế, kỹ sư C++ chuyên nghiệp luôn chạy Unit/Integration Test với Sanitizers ngay trên CI:",
        points: [
          "**ASan (`-fsanitize=address`)**: Bắt Heap/Stack/Global Buffer Overflow, Use-After-Free, Use-After-Return, và kèm sẵn LeakSanitizer (LSan). Chậm ~2x (nhanh hơn Valgrind 10 lần!).",
          "**TSan (`-fsanitize=thread`)**: Phát hiện **Data Race** (2 thread cùng truy cập 1 ô nhớ không có đồng bộ và có ít nhất 1 ghi) và cảnh báo thứ tự khóa mutex có nguy cơ Deadlock.",
          "**UBSan (`-fsanitize=undefined`)**: Bắt Signed Integer Overflow, Null pointer dereference, Shift âm/quá bit, Misaligned pointer."
        ]
      },
      {
        title: "Profiling Hiệu năng (perf & ftrace) & Cô lập Deadlock/Leak",
        body: "Đừng bao giờ đoán mò chỗ nào chậm — hãy đo bằng công cụ kernel overhead cực thấp:",
        points: [
          "**`perf` (Hardware PMU Sampling)**: Lấy mẫu instruction pointer định kỳ (vd: 99Hz) với overhead < 1–3%, xuất ra **FlameGraph** để thấy trực quan hàm nào chiếm % CPU lớn nhất, hoặc `perf stat` đo `cache-misses` / `branch-misses`.",
          "**`ftrace` / `trace-cmd`**: Công cụ tracing tích hợp sẵn trong Linux Kernel, cho phép soi từng context switch (`sched_switch`), thời điểm IRQ xảy ra và tìm nguyên nhân chính xác gây jitter trên Real-Time Linux.",
          "**Phân biệt Memory Leak vs FD Leak**: Đọc `/proc/<pid>/status` (`VmRSS` tăng dần = RAM leak; `pmap -x <pid>` xem tăng ở `[heap]` hay vùng `anon mmap`). Đếm `ls /proc/<pid>/fd | wc -l` tăng dần = quên `close()` socket/file."
        ]
      }
    ],
    code: `# 1. Debug tiến trình bị Deadlock trực tiếp trên target (không cần restart)
gdb -batch -ex "thread apply all bt" -p $(pidof my_ecu_app)

# 2. Tìm hàm ngốn CPU nhất trên Embedded Linux (ARM64)
perf record -F 99 -p $(pidof my_ecu_app) -g -- sleep 15
perf report --stdio

# 3. Kiểm tra Memory Leak dài hạn (RSS tăng dần theo giờ)
cat /proc/$(pidof my_ecu_app)/status | grep -E "VmRSS|VmSize|Threads"
pmap -x $(pidof my_ecu_app) | tail -n 10

# 4. Cross-debug trên host với gdb-multiarch + sysroot (Yocto)
# Target: gdbserver :2345 ./my_app
# Host:   gdb-multiarch ./my_app -ex "set sysroot /opt/sdk/sysroots/aarch64" -ex "target remote 192.168.1.10:2345"`,
    pitfalls: [
      "**Release binary bị strip symbol** trên board: trong Yocto luôn giữ gói `-dbg` (chứa `.debug` symbols khớp **Build-ID**) trên máy Host/CI để phân tích Core Dump từ hiện trường mà không làm nặng RootFS.",
      "**ASan (`-fsanitize=address`)** và **TSan (`-fsanitize=thread`)** không thể bật đồng thời trong 1 lần biên dịch; chạy 2 job riêng trên CI!",
      "Tiến trình ở trạng thái **D (Uninterruptible Sleep)** không thể `kill -9` được vì nó đang kẹt trong kernel syscall chờ I/O hoặc hardware lock — kiểm tra nguyên nhân bằng `cat /proc/<pid>/stack` và `dmesg`."
    ]
  }
];
