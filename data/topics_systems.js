// ============================================================================
// DATA MODULE 4: SYSTEM ARCHITECTURE, UML DIAGRAMS, IPC & DEBUGGING
// (Full QNX-Course-Grade Markdown Chapters with Mermaid Diagrams)
// ============================================================================
window.TOPICS_SYSTEMS = [
  {
    id: "sys-uml-diagrams-guide",
    domain: "systems",
    domainLabel: "UML & Design",
    level: "Senior",
    readTime: "10 phút",
    title: "Các Loại UML Diagram & Khi Nào Nên Chọn? (Chuẩn ASPICE SWE.2 / SWE.3)",
    subtitle: "Giáo trình đầy đủ: Phân loại 14 sơ đồ UML 2.5, ý nghĩa từng mũi tên ánh xạ sang C++, ví dụ Mermaid thực tế & ma trận chọn cho Embedded/Automotive",
    tldr: "UML 2.5 chia làm 2 nhánh lớn: Structural (Cấu trúc tĩnh — Hệ thống gồm những gì?) và Behavioral (Hành vi động — Hệ thống vận hành ra sao theo thời gian?). Trong Automotive/Embedded (ASPICE SWE.2 & SWE.3), 7 sơ đồ quan trọng nhất là: Component, Deployment, Class, Sequence, State Machine, Activity và Timing Diagram.",
    markdown: `
## 1. 🎯 Tổng Quan & Bản Chất Của UML 2.5

**UML (Unified Modeling Language)** không phải ngôn ngữ lập trình mà là **ngôn ngữ mô hình hóa trực quan chuẩn công nghiệp** (do OMG chuẩn hóa) giúp kiến trúc sư phần mềm, lập trình viên C++ và kỹ sư kiểm thử thống nhất thiết kế trước khi viết code.

Trong ngành **Automotive (ASPICE — Automotive SPICE)** và **ISO 26262**, tài liệu thiết kế bắt buộc phải có hai góc nhìn (**Static View** và **Dynamic View**) với khả năng truy vết (Traceability) hai chiều từ Yêu cầu (\`SWE.1\`) → Kiến trúc (\`SWE.2\`) → Thiết kế chi tiết (\`SWE.3\`) → Code C++.

\`\`\`mermaid
flowchart TD
    UML["UML 2.5 Diagrams (14 loại)"] --> S["1. Structural Diagrams<br/>(Cấu trúc TĨNH — WHAT)"]
    UML --> B["2. Behavioral Diagrams<br/>(Hành vi ĐỘNG — HOW / WHEN)"]

    S --> S1["Class Diagram (SWE.3 OOP C++)"]
    S --> S2["Component Diagram (SWE.2 SWC/IPC)"]
    S --> S3["Deployment Diagram (ECU/SoC/VM)"]
    S --> S4["Package / Composite / Object"]

    B --> B1["Sequence Diagram (IPC/SOME-IP/UDS)"]
    B --> B2["State Machine (Power/CAN/ADAS)"]
    B --> B3["Activity Diagram (Boot/OTA/Fork-Join)"]
    B --> B4["Timing Diagram (RTOS Hard Deadline)"]
    B --> B5["Use Case Diagram (SWE.1 Scope)"]
\`\`\`

> [!IMPORTANT]
> **Nguyên tắc vàng khi chọn UML:** Đừng cố vẽ tất cả các sơ đồ cho một tính năng. Mỗi sơ đồ trả lời **một câu hỏi kiến trúc khác nhau**. Chọn sai sơ đồ (ví dụ: dùng Sequence Diagram để vẽ thuật toán có 10 nhánh \`if/else\`) sẽ làm tài liệu rối rắm và vô giá trị khi review!

---

## 2. 🏛️ Nhóm 1: Structural Diagrams (Mô Tả Cấu Trúc Tĩnh)

### 2.1. Class Diagram (Sơ đồ lớp) — *Vũ khí chính của ASPICE SWE.3*
- **Bản chất**: Mô tả chi tiết các \`class\`, \`struct\`, \`interface\` (thuần ảo \`= 0\`), thuộc tính (\`+\` public, \`-\` private, \`#\` protected), phương thức và **mối quan hệ sở hữu bộ nhớ** giữa chúng.
- **Khi nào chọn**: Thiết kế chi tiết module C++, thiết kế lớp HAL/Driver trừu tượng hóa phần cứng, áp dụng Design Patterns (Strategy, Observer, State, Factory).

\`\`\`mermaid
classDiagram
    class ICanDriver {
        <<interface>>
        +send(frame: CanFrame) bool
        +receive() CanFrame
    }
    class SocketCanDriver {
        -int sock_fd_
        +send(frame: CanFrame) bool
        +receive() CanFrame
    }
    class RingBuffer {
        -uint8_t data_[4096]
        +push(frame: CanFrame) bool
    }
    class EcuController {
        -unique_ptr~RingBuffer~ rxBuf_
        -ICanDriver* bus_
        +processLoop() void
    }
    ICanDriver <|.. SocketCanDriver : Realization
    EcuController *-- RingBuffer : Composition (unique_ptr)
    EcuController o-- ICanDriver : Aggregation (non-owning)
\`\`\`

### 2.2. Bảng Phân Biệt 6 Loại Mũi Tên Kinh Điển Trong Class Diagram (Ánh Xạ Sang C++)

| Quan hệ | Ký hiệu mũi tên | Ánh xạ trực tiếp sang Modern C++ | Vòng đời & Quyền sở hữu (Ownership) |
| :--- | :--- | :--- | :--- |
| **Inheritance** (Kế thừa) | Đường liền + Tam giác rỗng \`──▷\` | \`class CanFd : public CanBase\` | Quan hệ **IS-A** (kế thừa cả code lẫn interface) |
| **Realization** (Thực thi) | Đường đứt + Tam giác rỗng \`┄┄▷\` | \`class SocketCan : public ICanDriver\` | Implement interface thuần ảo (\`= 0\`) |
| **Composition** (Hợp thành) | Hình thoi **ĐEN** \`◆───\` | Member by value hoặc \`std::unique_ptr<T>\` | **Sở hữu chặt**: Cha bị hủy → Con lập tức bị hủy theo! |
| **Aggregation** (Tập hợp) | Hình thoi **TRẮNG** \`◇───\` | Raw pointer \`T*\`, \`T&\`, hoặc \`shared_ptr<T>\` | **Sở hữu lỏng**: Cha bị hủy → Con vẫn sống độc lập bên ngoài |
| **Association** (Liên kết) | Đường liền \`───>\` | Lưu con trỏ/tham chiếu để giao tiếp dài hạn | Biết nhau ở cấp biến thành viên |
| **Dependency** (Phụ thuộc) | Đường đứt \`┄┄┄>\` | Tham số hàm \`void send(const CanFrame&)\` | Phụ thuộc tạm thời trong thân hàm (mức yếu nhất) |

### 2.3. Component Diagram (Sơ đồ thành phần) — *Vũ khí chính của ASPICE SWE.2*
- **Bản chất**: Nâng tầm nhìn lên mức **module / process / AUTOSAR SWC / thư viện \`.so\`**. Giao tiếp giữa các thành phần được chuẩn hóa qua **Provided Interface** (ký hiệu kẹo mút — lollipop) và **Required Interface** (ký hiệu ổ cắm — socket).
- **Khi nào chọn**: Phân chia kiến trúc tổng thể giữa nhiều team (team CAN, team SOME/IP, team HMI), thiết kế ranh giới tiến trình Linux/QNX và giao thức IPC.

### 2.4. Deployment Diagram (Sơ đồ triển khai)
- **Bản chất**: Trả lời câu hỏi **"Phần mềm nào chạy trên con chip/VM nào?"**. Thể hiện **Node vật lý** (SoC Snapdragon Cockpit, Safety Island MCU R52, Radar ECU), **Execution Environment** (QNX Host ASIL-B, Linux Guest VM QM, Classic RTOS), **Artifact** (binary, \`.dtb\`, \`.qvmconf\`) và **Communication Path** (CAN-FD, Automotive Ethernet 1000BASE-T1, \`vdev-shmem\`).
- **Khi nào chọn**: Trình bày kiến trúc Mixed-Criticality Hypervisor, giải trình FFI (ISO 26262) và phân bổ tài nguyên phần cứng.

### 2.5. Package, Composite Structure & Object Diagram
- **Package Diagram**: Gom module thành tầng (\`App → Middleware → HAL → BSP\`) để kiểm soát chiều phụ thuộc (Dependency Inversion, chống Circular Dependency).
- **Composite Structure**: Phóng to cấu trúc nội bộ bên trong 1 Component phức tạp cùng các Port kết nối.
- **Object Diagram**: Ảnh chụp (snapshot) giá trị thực tế của các object tại 1 thời điểm runtime cụ thể (dùng khi debug cấu trúc dữ liệu phức tạp).

---

## 3. ⚡ Nhóm 2: Behavioral Diagrams (Mô Tả Hành Vi Động)

### 3.1. Sequence Diagram (Sơ đồ tuần tự)
- **Bản chất**: Trục ngang là các tiến trình/đối tượng (**Lifeline**), trục dọc là **thời gian từ trên xuống dưới**.
- **Ký hiệu mũi tên bắt buộc thuộc**:
  - **Synchronous Call** (mũi tên đặc \`─▶\`): Caller bị block chờ trả lời (ví dụ: QNX \`MsgSend()\`, SOME/IP Method RPC, UDS Request).
  - **Asynchronous Message** (mũi tên mở \`─>\`): Gửi xong chạy tiếp không chờ (ví dụ: QNX Pulse, CAN Event, SOME/IP Event Notification).
  - **Return** (nét đứt \`┄>\`): Kết quả trả về (\`MsgReply\`, UDS Positive/Negative Response).
  - **Combined Fragments**: \`alt\` (if/else), \`opt\` (if), \`loop\` (vòng lặp), \`par\` (chạy song song).
- **Khi nào chọn**: Thiết kế giao thức bắt tay mạng/IPC (SOME/IP-SD, UDS Flashing \`0x10 → 0x27 → 0x34 → 0x36\`, QNX Resource Manager \`open()\`).

\`\`\`mermaid
sequenceDiagram
    autonumber
    participant Tester as Diagnostic Tester
    participant ECU as ECU Bootloader (UDS)
    Tester->>ECU: 0x10 0x02 (Programming Session)
    ECU-->>Tester: 0x50 0x02 (Positive Response)
    Tester->>ECU: 0x27 0x01 (Request Seed)
    ECU-->>Tester: 0x67 0x01 [Seed]
    Tester->>ECU: 0x27 0x02 [Computed Key]
    ECU-->>Tester: 0x67 0x02 (Security Unlocked)
    Tester->>ECU: 0x31 0x01 EraseMemory
    ECU-->>Tester: 0x7F 0x31 0x78 (NRC ResponsePending!)
    ECU-->>Tester: 0x71 0x01 (Erase Complete)
\`\`\`

### 3.2. State Machine Diagram (Sơ đồ trạng thái)
- **Bản chất**: Mô tả toàn bộ vòng đời trạng thái rời rạc của **MỘT thực thể duy nhất**. Mỗi mũi tên chuyển trạng thái tuân theo cú pháp chuẩn: \`Event [Guard Condition] / Action\`, và mỗi trạng thái có thể chứa \`entry /\`, \`do /\`, \`exit /\`.
- **Khi nào chọn**: Quản lý Power Mode (Sleep / Standby / Run / Shutdown), CAN Error State (Error Active / Passive / Bus-Off), ADAS Feature State, UDS Session Lifecycle.

\`\`\`mermaid
stateDiagram-v2
    [*] --> ErrorActive : Power On (TEC=0, REC=0)
    ErrorActive --> ErrorPassive : TEC >= 128 or REC >= 128
    ErrorPassive --> ErrorActive : TEC < 128 and REC < 128
    ErrorPassive --> BusOff : TEC > 255 [TX Disabled!]
    BusOff --> ErrorActive : 128 x 11 Recessive Bits / restart-ms
\`\`\`

> [!CAUTION]
> **Tiêu chuẩn ISO 26262 khi vẽ State Machine:** Bắt buộc phải định nghĩa rõ **Initial State**, trạng thái an toàn (**Safe State / Fault State**), và quy định rõ cách xử lý **Unexpected Event** ở mọi trạng thái để phần mềm không bao giờ rơi vào trạng thái treo vô định.

### 3.3. Activity Diagram (Sơ đồ hoạt động)
- **Bản chất**: Giống Flowchart nâng cao nhưng mạnh hơn hẳn nhờ có **Fork/Join Bar** (tách và đồng bộ các luồng chạy song song đa luồng) và **Swimlanes** (chia cột xem module/thread nào thực hiện bước nào).
- **Khi nào chọn**: Luồng Boot song song, quy trình **OTA Update A/B Partition có Rollback**, thuật toán xử lý phức tạp có nhiều nhánh quyết định.

### 3.4. Timing Diagram (Sơ đồ thời gian)
- **Bản chất**: Trục ngang là **thời gian tuyệt đối (\`ms\` hoặc \`µs\`)**, trục dọc là trạng thái của từng task/tín hiệu.
- **Khi nào chọn**: Chứng minh ràng buộc **Hard Real-Time** (Cold Boot \`< 2000ms\`, Watchdog refresh \`< 50ms\`, phân tích Priority Inversion trên Linux PREEMPT_RT / QNX).

### 3.5. Use Case Diagram
- **Bản chất**: Mô tả góc nhìn người dùng / hệ thống ngoài (**Actor**) tương tác với các tính năng (**Use Case**) thông qua \`<<include>>\` (bắt buộc phải gọi) và \`<<extend>>\` (tùy chọn mở rộng khi thỏa điều kiện).
- **Khi nào chọn**: Chỉ dùng ở giai đoạn phân tích yêu cầu (**SYS.2 / SWE.1**) để chốt phạm vi dự án với khách hàng/PM.

---

## 4. 🧭 Ma Trận Quyết Định Nhanh (Chọn Đúng Trong 5 Giây)

| Câu hỏi bạn đang muốn trả lời | Chọn ngay sơ đồ | Giai đoạn ASPICE |
| :--- | :--- | :--- |
| *"Tính năng này phục vụ ai và gồm những chức năng nào?"* | **Use Case Diagram** | SWE.1 |
| *"Hệ thống chia thành những process/SWC nào và nối nhau qua interface gì?"* | **Component Diagram** | SWE.2 |
| *"Process/VM nào nằm trên SoC nào, nối nhau qua CAN hay Ethernet?"* | **Deployment Diagram** | SWE.2 |
| *"Các process/ECU bắt tay gửi nhận gói tin theo thứ tự nào?"* | **Sequence Diagram** | SWE.2 / SWE.3 |
| *"Cấu trúc class C++, kế thừa và quyền sở hữu con trỏ ra sao?"* | **Class Diagram** | SWE.3 |
| *"Module này đổi trạng thái thế nào khi nhận sự kiện / gặp lỗi?"* | **State Machine Diagram** | SWE.3 |
| *"Quy trình xử lý bước nào tuần tự, bước nào chạy song song?"* | **Activity Diagram** | SWE.3 |
| *"Deadline cứng tính bằng ms/µs có bị vi phạm không?"* | **Timing Diagram** | SWE.2 / RT Analysis |
`,
    code: `// Ánh xạ trực tiếp từ UML Class Diagram sang Modern C++ (Ownership chuẩn):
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
      "Nhồi nhét quá nhiều logic `if/else` vào **Sequence Diagram** thay vì chuyển sang **Activity Diagram** hoặc **State Machine Diagram** — Sequence chỉ nên tập trung vào *giao tiếp giữa các thành phần*.",
      "Trong **State Machine**, luôn vẽ trạng thái **Fault / Safe State** và xử lý **Unexpected Event** — tiêu chí bắt buộc khi review ISO 26262 / ASPICE."
    ]
  },
  {
    id: "sys-ipc-epoll",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    readTime: "7 phút",
    title: "Linux IPC Architecture & High-Performance I/O (epoll Reactor)",
    subtitle: "Zero-Copy Shared Memory + Futex, Unix Domain Socket (SCM_RIGHTS), Binder, D-Bus & epoll LT/ET",
    tldr: "Chọn IPC đúng quyết định hiệu năng toàn hệ thống: Shared Memory (shm_open/memfd) + Lock-free Ring Buffer cho dữ liệu lớn/latency cực thấp (Camera/Lidar/ADAS); Unix Domain Socket / vsomeip cho RPC; D-Bus chỉ dùng cho control plane tần suất thấp.",
    markdown: `
## 1. 🎯 Bản Chất IPC Trên Embedded Linux: Cuộc Chiến Về Số Lần Copy

Mỗi tiến trình Linux chạy trong một **Không gian địa chỉ ảo (Virtual Address Space)** tách biệt hoàn toàn nhờ MMU. Vì Process A không thể đọc trực tiếp RAM của Process B, các cơ chế IPC truyền thống (Pipe, Socket, Message Queue) buộc phải nhờ Kernel đứng giữa sao chép dữ liệu **2 lần**: \`User Space A → Kernel Buffer → User Space B\`.

\`\`\`mermaid
flowchart LR
    subgraph PA ["Process A (Camera / Sensor)"]
        A1["1. Ghi Frame trực tiếp vào SHM"]
        A2["2. Ghi 8 bytes vào eventfd"]
    end
    subgraph SHM ["POSIX Shared Memory (/dev/shm)"]
        RING["SPSC Lock-Free Ring Buffer<br/>(0 lần copy qua Kernel!)"]
    end
    subgraph PB ["Process B (ADAS / HMI)"]
        B1["epoll_wait() thức dậy O(1)"]
        B2["Đọc thẳng Frame từ SHM"]
    end
    A1 --> RING
    RING --> B2
    A2 -.->|Wakeup Notification| B1
\`\`\`

## 2. 📊 So Sánh Chuyên Sâu Các Cơ Chế IPC

| Cơ chế IPC | Số lần Copy | Latency (ARM64) | Đặc trưng cốt lõi & Khi nào chọn |
| :--- | :--- | :--- | :--- |
| **Shared Memory (\`shm_open\`/\`memfd\`)** | **0 copy** | **~1–3 µs** | Nhanh nhất; chỉ lo Data Plane, phải kết hợp \`eventfd\` / \`futex\` / \`sem\` để báo hiệu. Dùng cho Camera, LiDAR, Audio. |
| **Unix Domain Socket (\`AF_UNIX\`)** | 2 copies | ~15–30 µs | Bỏ qua tầng TCP/IP, hỗ trợ \`epoll\` và **truyền File Descriptor (\`SCM_RIGHTS\`)** (cốt lõi của Wayland & \`DMA-BUF\`). |
| **POSIX Message Queue** | 2 copies | ~15–25 µs | Hỗ trợ **độ ưu tiên tin nhắn (message priority)**, tin nhắn khẩn được đọc trước. |
| **Android Binder (AAOS)** | **1 copy** | ~40–80 µs | Driver \`/dev/binder\` ánh xạ \`mmap\` vào tiến trình nhận; gắn sẵn UID/PID bảo mật, RPC đồng bộ. |
| **D-Bus** | **4 copies** | ~150–400 µs | Đi qua broker \`dbus-daemon\` + serialize nặng → **chỉ dùng cho control plane tần suất thấp** (Settings, Bluetooth). |

> [!WARNING]
> **Bẫy Deadlock liên tiến trình (Robust Mutex):** Nếu bạn đặt một \`pthread_mutex_t\` (\`PTHREAD_PROCESS_SHARED\`) bên trong Shared Memory và Process A bất ngờ bị \`kill -9\` khi đang giữ khóa, Process B sẽ bị **treo vĩnh viễn** trừ khi bạn bật thuộc tính \`PTHREAD_MUTEX_ROBUST\`, bắt mã lỗi \`EOWNERDEAD\`, khôi phục dữ liệu rồi gọi \`pthread_mutex_consistent()\`.

## 3. ⚙️ Cơ Chế I/O Multiplexing: \`select\` vs \`poll\` vs \`epoll\`

Thay vì tạo hàng chục thread blocking (tốn RAM stack + mutex lock contention), kiến trúc **Single-Threaded Reactor** dùng 1 vòng lặp duy nhất theo dõi đồng thời hàng trăm File Descriptor:

1. **\`select()\`**: Dùng bitmask \`fd_set\` bị **giới hạn cứng 1024 fds (\`FD_SETSIZE\`)**; mỗi lần gọi phải copy toàn bộ bitmask từ User xuống Kernel và Kernel duyệt tuyến tính **O(N)**.
2. **\`poll()\`**: Dùng mảng động \`pollfd\` nên bỏ giới hạn 1024, nhưng vẫn copy mảng và duyệt **O(N)** mỗi lần gọi.
3. **\`epoll\`**: Lưu danh sách fd bằng **Red-Black Tree** ngay trong Kernel (\`epoll_ctl\`). Khi phần cứng/socket có dữ liệu, callback trong kernel đẩy fd đó vào **Ready List** → \`epoll_wait()\` chỉ trả về đúng các fd đang sẵn sàng trong **O(1)**.

### Phân biệt Level-Triggered (LT) vs Edge-Triggered (\`EPOLLET\`)
- **Level-Triggered (Mặc định)**: Miễn là buffer kernel còn dữ liệu chưa đọc hết, \`epoll_wait()\` sẽ tiếp tục báo ở lần gọi kế tiếp → dễ viết, không sợ sót dữ liệu.
- **Edge-Triggered (\`EPOLLET\`)**: Chỉ báo **đúng 1 lần duy nhất** khi buffer chuyển từ rỗng sang có dữ liệu. **Bắt buộc** đặt fd ở chế độ \`O_NONBLOCK\` và đọc/ghi trong vòng lặp \`while\` cho tới khi gặp \`EAGAIN\` / \`EWOULDBLOCK\`, nếu không dữ liệu còn dư sẽ nằm im mãi mãi!

> [!TIP]
> **Gom mọi sự kiện về 1 vòng lặp \`epoll_wait\`:** Trong Linux, mọi thứ đều có thể biến thành File Descriptor: dùng **\`timerfd_create()\`** cho timer định kỳ, **\`signalfd()\`** để bắt \`SIGTERM\`/\`SIGINT\` an toàn không cần async handler, và **\`eventfd()\`** để đánh thức từ thread khác!
`,
    code: `// Single-threaded Reactor dùng epoll + timerfd + socketCAN (Zero Mutex!)
int epfd = ::epoll_create1(EPOLL_CLOEXEC);
struct epoll_event ev{};
ev.events = EPOLLIN; // Hoặc EPOLLIN | EPOLLET (nhớ bật O_NONBLOCK + đọc loop tới EAGAIN!)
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
      "`epoll` chế độ **Edge-Triggered (`EPOLLET`)** bắt buộc phải dùng `O_NONBLOCK` và đọc loop tới `EAGAIN` — nếu chỉ đọc 1 lần sẽ bị mất sự kiện vĩnh viễn!",
      "Đặt mutex trong Shared Memory giữa 2 process phải cấu hình `PTHREAD_MUTEX_ROBUST` để không bị deadlock khi 1 process crash bất ngờ.",
      "Truyền File Descriptor (`DMA-BUF fd` / `memfd`) giữa 2 process qua Unix Domain Socket dùng `sendmsg()` với ancillary data `SCM_RIGHTS`."
    ]
  },
  {
    id: "sys-debugging-profiling",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Expert",
    readTime: "7 phút",
    title: "Crash Forensics, Sanitizers & Linux Performance Profiling",
    subtitle: "Phân tích Core Dump + Build-ID, SIGSEGV/SIGBUS/SIGABRT, ASan/TSan/UBSan, perf FlameGraph & ftrace",
    tldr: "Kỹ sư Senior khác Junior ở tốc độ cô lập root cause: Crash (SIGSEGV/SIGABRT) → Core Dump + Cross-GDB (bt full, Build-ID); Memory/Race bug → ASan/TSan trên CI; CPU spike → perf record + FlameGraph; Deadlock/Hang → gdb batch thread backtrace & ftrace.",
    markdown: `
## 1. 🔍 Quy Trình Điều Tra Sự Cố Có Hệ Thống (Forensics Decision Tree)

Khi một ECU Embedded Linux trên xe gặp sự cố (crash ngẫu nhiên sau 10 tiếng, tăng RAM chậm, hoặc treo 100% CPU), tuyệt đối không đoán mò — hãy phân loại theo triệu chứng để chọn đúng công cụ:

\`\`\`mermaid
flowchart TD
    ISSUE["Sự cố trên Target Linux"] --> C1["Crash (SIGSEGV / SIGABRT)"]
    ISSUE --> C2["Tăng RAM / Hết FD dần"]
    ISSUE --> C3["CPU 100% / Giật lag RT"]
    ISSUE --> C4["Treo cứng / Deadlock"]

    C1 --> T1["Core Dump + gdb-multiarch<br/>(-dbg symbols khớp Build-ID)<br/>Chạy lại với ASan / UBSan"]
    C2 --> T2["/proc/PID/status (VmRSS)<br/>pmap -x PID & ls /proc/PID/fd<br/>Heaptrack / Valgrind Massif"]
    C3 --> T3["top -H -p PID (tìm TID)<br/>perf record -g → FlameGraph<br/>ftrace / trace-cmd (RT Jitter)"]
    C4 --> T4["gdb -batch 'thread apply all bt'<br/>strace -f -T -p PID<br/>/proc/PID/task/TID/wchan"]
\`\`\`

## 2. 💥 Giải Mã Các Tín Hiệu Crash & Phân Tích Core Dump

1. **\`SIGSEGV\` (Segmentation Fault)**: Truy cập địa chỉ NULL, con trỏ đã \`free\` (Use-After-Free), ghi tràn mảng vượt page, hoặc ghi vào vùng \`.rodata\`.
2. **\`SIGBUS\` (Bus Error)**: Truy cập bộ nhớ không căn lề (unaligned access trên ARM/RISC-V), hoặc truy cập vùng \`mmap()\` vượt quá kích thước thực tế của file.
3. **\`SIGABRT\` (Abort)**: Chương trình tự hủy do \`assert()\` fail, exception không được \`catch\` (\`std::terminate\`), hoặc **glibc allocator phát hiện Heap Corruption / Double Free**.

### Kỹ thuật Cross-Debug Core Dump từ Yocto Production Board
- Binary trên xe luôn bị \`strip\` debug symbol để giảm dung lượng Flash.
- Khi build trên Yocto/CI, mỗi binary đều được nhúng 1 mã **GNU Build-ID** duy nhất (\`readelf -n app | grep "Build ID"\`).
- Gói \`-dbg\` lưu trên máy Host/CI chứa file \`.debug\` khớp đúng Build-ID đó → chỉ cần kéo file \`core.dump\` từ xe về Host, chạy \`gdb-multiarch\` kèm \`set sysroot\` là xem được **đúng dòng code C++, giá trị biến cục bộ (\`bt full\`) và toàn bộ thanh ghi CPU lúc crash**!

## 3. 🛡️ Bộ 3 Sanitizers (Compiler Instrumentation) vs Valgrind

| Công cụ | Bắt lỗi gì? | Overhead | Lưu ý thực chiến |
| :--- | :--- | :--- | :--- |
| **ASan (\`-fsanitize=address\`)** | Heap/Stack Buffer Overflow, Use-After-Free, Memory Leak (LSan) | ~2x CPU, ~2x RAM | Nhanh hơn Valgrind 10x — bắt buộc bật trên CI Unit Test! |
| **TSan (\`-fsanitize=thread\`)** | **Data Race** giữa các thread, nguy cơ Deadlock thứ tự lock | ~5–10x CPU | **Không thể bật chung với ASan** trong cùng 1 lần compile! |
| **UBSan (\`-fsanitize=undefined\`)** | Signed integer overflow, null deref, shift lỗi, misaligned ptr | Rất thấp (~1.2x) | Bật song song cùng ASan để quét sạch Undefined Behavior. |
| **Valgrind / Heaptrack** | Memory leak dài hạn, phân tích peak heap theo thời gian | 10–30x (Valgrind) | \`heaptrack\` nhẹ hơn nhiều, vẽ được biểu đồ RAM tăng ở hàm nào. |

## 4. ⚡ Profiling Hiệu Năng: \`perf\` vs \`strace\` vs \`ftrace\`

- **\`perf\`**: Dùng bộ đếm phần cứng **PMU (Performance Monitoring Unit)** để lấy mẫu (sampling) định kỳ → overhead cực thấp **< 1–3%**, chạy an toàn ngay trên board thật đang tải nặng để vẽ **FlameGraph**.
- **\`strace\`**: Dùng \`ptrace\` chặn **mọi syscall** → làm chậm app **10–50 lần**! Chỉ dùng ngắn hạn khi cần biết tiến trình đang mở file nào hoặc kẹt ở syscall nào.
- **\`ftrace\` / \`trace-cmd\`**: Tích hợp sẵn trong Linux Kernel, ghi log chính xác từng microsecond của \`sched_switch\` và Hard/Soft IRQ → công cụ số 1 để tìm nguyên nhân spike latency trên \`PREEMPT_RT\`.

> [!CAUTION]
> **Tiến trình ở trạng thái \`D\` (Uninterruptible Sleep):** Bạn **không thể \`kill -9\`** tiến trình ở trạng thái \`D\` vì nó đang kẹt bên trong Kernel Syscall chờ phần cứng I/O hoặc driver lock. Hãy kiểm tra stack kernel bằng \`cat /proc/<pid>/stack\` và \`dmesg\`.
`,
    code: `# 1. Dump toàn bộ call stack của mọi thread khi app bị Deadlock (không cần restart!)
gdb -batch -ex "thread apply all bt" -p $(pidof my_ecu_app)

# 2. Tìm hàm C++ ngốn CPU nhất trên ARM64 target
perf record -F 99 -p $(pidof my_ecu_app) -g -- sleep 15
perf report --stdio

# 3. Kiểm tra Memory Leak vs File Descriptor Leak dài hạn
cat /proc/$(pidof my_ecu_app)/status | grep -E "VmRSS|VmSize|Threads"
ls -l /proc/$(pidof my_ecu_app)/fd | wc -l

# 4. Cross-debug trên Host với gdb-multiarch + Yocto Sysroot
gdb-multiarch ./my_app -ex "set sysroot /opt/sdk/sysroots/aarch64" -ex "core-file core.dump"`,
    pitfalls: [
      "Luôn lưu trữ gói `-dbg` (chứa debug symbols khớp Build-ID) cho mỗi bản release trên CI/CD để có thể giải mã Core Dump từ xe khách hàng.",
      "`-fsanitize=address` (ASan) và `-fsanitize=thread` (TSan) xung đột nhau — phải tách thành 2 job CI riêng biệt.",
      "Đừng chạy `strace` lên tiến trình Real-Time đang điều khiển phần cứng vì overhead `ptrace` sẽ làm miss deadline ngay lập tức."
    ]
  }
];
