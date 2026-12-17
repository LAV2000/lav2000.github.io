// ============================================================================
// DATA MODULE 5: SENIOR/EXPERT INTERVIEW Q&A BANK, QUIZ & CHEAT SHEETS
// ============================================================================
window.INTERVIEW_QA = [
  // ==================== MODERN C++ ====================
  {
    id: "qa-cpp-1",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    question: "Giải thích cơ chế vtable và vptr trong C++. Tại sao destructor của base class phải là virtual?",
    answer: [
      "Mỗi class có ít nhất 1 hàm `virtual` sẽ có 1 bảng **vtable** (lưu trong vùng nhớ chỉ đọc `.rodata`) chứa con trỏ hàm của các hàm virtual.",
      "Mỗi object instance của class đó có 1 con trỏ ẩn **vptr** (8 bytes trên 64-bit) trỏ tới vtable của đúng kiểu runtime.",
      "Khi gọi `delete basePtr` mà `~Base()` KHÔNG phải `virtual`, compiler gọi tĩnh `~Base()` (static binding) → `~Derived()` không bao giờ chạy → **Undefined Behavior** và leak tài nguyên của Derived."
    ],
    keywords: ["vtable (.rodata)", "vptr (+8 bytes)", "Dynamic Dispatch", "Undefined Behavior"],
    followup: "Điều gì xảy ra nếu gọi hàm virtual ngay bên trong Constructor của Base? (Trả lời: Luôn gọi bản Base, không gọi Derived vì Derived chưa được khởi tạo và vptr lúc đó đang trỏ vtable của Base)."
  },
  {
    id: "qa-cpp-2",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    question: "So sánh `std::unique_ptr`, `std::shared_ptr`, `std::weak_ptr` và tại sao nên ưu tiên `std::make_shared`?",
    answer: [
      "`unique_ptr`: Exclusive ownership, không copy được (chỉ move), **zero overhead** (kích thước = 1 raw pointer). Là lựa chọn mặc định.",
      "`shared_ptr`: Shared ownership dùng atomic reference counting trong **Control Block** (kích thước = 2 raw pointers: ptr + control block).",
      "`weak_ptr`: Non-owning observer, dùng để phá **Cyclic Reference**; phải gọi `.lock()` để nâng cấp thread-safe sang `shared_ptr` trước khi dùng.",
      "`make_shared`: Gộp 1 lần cấp phát heap duy nhất cho cả Object và Control Block (tăng cache locality, exception-safe). Nhược điểm: nếu còn `weak_ptr` sống sau khi `strong_count == 0`, vùng nhớ object vẫn chưa được `free` ngay."
    ],
    keywords: ["Control Block", "Single Allocation", "Cyclic Reference", "weak_ptr::lock()"],
    followup: "`shared_ptr` có thread-safe hoàn toàn không? (Chỉ ref-count là atomic; đọc/ghi cùng 1 biến shared_ptr hoặc dữ liệu bên trong T vẫn cần mutex)."
  },
  {
    id: "qa-cpp-3",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    question: "`std::move` thực sự làm gì? Tại sao Move Constructor nên có `noexcept`?",
    answer: [
      "`std::move(x)` **KHÔNG** di chuyển dữ liệu — nó chỉ là `static_cast<T&&>(x)` để ép lvalue thành rvalue (xvalue), cho phép overload resolution chọn Move Constructor / Move Assignment.",
      "Nếu Move Constructor KHÔNG có `noexcept`, các container như `std::vector` khi resize (reallocate) sẽ buộc phải **COPY** thay vì MOVE để đảm bảo **Strong Exception Safety Guarantee** (nếu throw giữa chừng vẫn giữ nguyên trạng thái cũ)."
    ],
    keywords: ["static_cast<T&&>", "xvalue", "noexcept", "Strong Exception Guarantee", "NRVO"],
    followup: "Có nên viết `return std::move(local_obj);` không? (KHÔNG! Nó phá hỏng NRVO — Named Return Value Optimization)."
  },
  {
    id: "qa-cpp-4",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Expert",
    question: "Phân biệt `volatile` và `std::atomic` trong C++. Khi nào dùng cái nào trên Embedded?",
    answer: [
      "`volatile` chỉ ngăn compiler tối ưu hóa việc đọc/ghi biến (không cache vào thanh ghi CPU, không loại bỏ lệnh thừa). Nó **KHÔNG đảm bảo tính nguyên tử (atomicity)** và **KHÔNG tạo memory barrier** giữa các CPU core.",
      "`volatile` chỉ dùng cho **MMIO hardware registers** (thanh ghi ngoại vi), bộ nhớ thay đổi bởi DMA/ISR trên MCU, hoặc `sig_atomic_t`.",
      "`std::atomic` đảm bảo thao tác nguyên tử và kiểm soát **Memory Ordering** (tạo lệnh `DMB`/`LDAR`/`STLR` trên ARM64) → dùng cho giao tiếp giữa các thread."
    ],
    keywords: ["MMIO", "No Atomicity", "Memory Barrier", "ARM Weak Memory Model"],
    followup: "Giải thích `memory_order_acquire` và `memory_order_release`? (Release cấm ghi/đọc phía trước trôi xuống sau; Acquire cấm đọc/ghi phía sau trôi lên trước → tạo quan hệ happens-before cho lock-free SPSC queue)."
  },
  {
    id: "qa-cpp-5",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    question: "Spurious Wakeup trong `std::condition_variable` là gì và cách viết chuẩn?",
    answer: [
      "Spurious Wakeup là hiện tượng thread đang `wait()` trên `condition_variable` bị đánh thức đột ngột dù không có thread nào gọi `notify_one()`/`notify_all()` (do OS/POSIX futex signal).",
      "Luôn dùng `cv.wait(lock, predicate)` (tương đương vòng lặp `while (!predicate()) cv.wait(lock);`) — **tuyệt đối không dùng `if`**.",
      "Nên `unlock()` mutex trước khi xử lý dữ liệu nặng (hoặc trước khi `notify` để tránh thread được đánh thức chạy vào lại bị block ngay ở mutex)."
    ],
    keywords: ["Spurious Wakeup", "Predicate Lambda", "unique_lock", "Lost Wakeup"],
    followup: "Lost Wakeup xảy ra khi nào? (Khi producer thay đổi flag và gọi notify mà KHÔNG giữ mutex, xảy ra đúng kẽ hở giữa lúc consumer kiểm tra điều kiện và lúc consumer vào sleep)."
  },
  {
    id: "qa-cpp-6",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Expert",
    question: "False Sharing là gì trên Multi-core Embedded SoC và cách khắc phục?",
    answer: [
      "CPU đọc/ghi RAM theo đơn vị **Cache Line** (thường 64 bytes). Nếu Thread 1 liên tục ghi biến `a` và Thread 2 liên tục ghi biến `b` nhưng `a` và `b` nằm trên cùng 1 cache line, giao thức cache coherency (MESI) sẽ liên tục invalidate cache giữa 2 core.",
      "Hậu quả: hiệu năng multithreading giảm thê thảm dù không hề dùng chung biến hay mutex.",
      "Khắc phục: dùng `alignas(64)` (hoặc `alignas(std::hardware_destructive_interference_size)`) để đẩy 2 biến sang 2 cache line riêng biệt."
    ],
    keywords: ["Cache Line 64B", "MESI Protocol", "alignas(64)", "Cache Bouncing"],
    followup: "Làm sao phát hiện False Sharing trên Linux? (Dùng `perf c2c` hoặc `perf stat -e cache-misses`)."
  },
  {
    id: "qa-cpp-7",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    question: "Static Polymorphism (CRTP) khác Dynamic Polymorphism (virtual) như thế nào trong Embedded?",
    answer: [
      "Dynamic Polymorphism dùng `virtual` → quyết định hàm ở **runtime** qua vtable, tốn 1 con trỏ vptr/object, khó inline, có thể gây branch misprediction / icache miss.",
      "CRTP (`class Derived : public Base<Derived>`) dùng template → quyết định ở **compile-time**, compiler có thể inline toàn bộ hàm → **zero runtime overhead**, rất phù hợp cho HAL driver hoặc hot-path xử lý tín hiệu.",
      "Nhược điểm của CRTP: tăng code size (template bloat) và không lưu chung nhiều kiểu khác nhau vào 1 `std::vector<Base*>` được (trừ khi dùng `std::variant`)."
    ],
    keywords: ["CRTP", "Inlining", "Compile-time", "Code Bloat", "std::variant"],
    followup: "C++20 có gì giúp thay thế hoặc cải thiện CRTP? (`Concepts` để ràng buộc interface rõ ràng ngay lúc compile thay vì báo lỗi template dài hàng trăm dòng)."
  },
  {
    id: "qa-cpp-8",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    question: "Giải thích Rule of 0, Rule of 3 và Rule of 5 trong C++.",
    answer: [
      "**Rule of 0** (Ưu tiên số 1): Class không tự quản lý raw resource (dùng `unique_ptr`, `vector`, `string`) → không tự viết Destructor, Copy hay Move, để compiler tự sinh.",
      "**Rule of 3** (C++98): Nếu cần tự định nghĩa 1 trong 3 (Destructor, Copy Ctor, Copy Assign) thì phải định nghĩa cả 3.",
      "**Rule of 5** (C++11+): Bổ sung thêm Move Ctor và Move Assign. Lưu ý: nếu bạn tự khai báo Destructor (dù là `= default`), compiler sẽ **KHÔNG tự sinh Move operations** (tự fallback về Copy!)."
    ],
    keywords: ["RAII", "Rule of Zero", "Implicit Move Suppression", "= default / = delete"],
    followup: "Copy-and-Swap idiom dùng để làm gì? (Cài đặt Copy/Move Assignment gọn gàng, tự xử lý self-assignment và đạt Strong Exception Safety)."
  },

  // ==================== EMBEDDED LINUX ====================
  {
    id: "qa-linux-1",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    question: "Trình bày chi tiết quá trình Boot của một hệ thống Embedded Linux (ARM64) và cách tối ưu xuống dưới 2 giây?",
    answer: [
      "5 giai đoạn: **Boot ROM** (chip) → **SPL / TF-A** (init DDR, Clock, EL3 Secure) → **U-Boot** (load Kernel + DTB) → **Linux Kernel** (parse DTB, probe driver, mount RootFS) → **Userspace (`systemd`/init)** → Automotive App.",
      "Tối ưu Bootloader: `bootdelay=0`, Falcon Mode (SPL load thẳng Kernel bỏ qua U-Boot), dùng DMA đọc eMMC/UFS.",
      "Tối ưu Kernel: thêm `quiet` vào bootargs (tắt log UART cực chậm), dùng `initcall_debug` tìm driver probe lâu, bỏ driver thừa, nén LZ4 thay vì gzip.",
      "Tối ưu Userspace: dùng `systemd-analyze blame/critical-chain`, khởi động song song, dùng read-only SquashFS/EROFS, tách service không quan trọng sang khởi động trễ (deferred)."
    ],
    keywords: ["SPL/TF-A", "U-Boot Falcon Mode", "initcall_debug", "quiet UART", "systemd-analyze"],
    followup: "Nếu ứng dụng cần hiện camera lùi trong < 1.5s mà Linux chưa boot xong thì xử lý kiến trúc thế nào? (Chạy sớm trên R52 Safety Island MCU hoặc tách hiển thị early-splash ngay từ U-Boot/Hypervisor)."
  },
  {
    id: "qa-linux-2",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    question: "Phân biệt `kmalloc`, `vmalloc`, `kzalloc` và CMA trong Linux Kernel?",
    answer: [
      "`kmalloc`: Cấp bộ nhớ **liên tục cả về vật lý và ảo** (dựa trên SLAB/SLUB allocator), tốc độ rất nhanh, dùng được cho **DMA** phần cứng. Giới hạn kích thước (thường vài MB).",
      "`vmalloc`: Chỉ liên tục về **địa chỉ ảo**, các trang vật lý có thể nằm rải rác. Cấp được buffer rất lớn nhưng chậm hơn (phải cập nhật page table + tốn TLB) và không dùng trực tiếp cho DMA thường (trừ Scatter-Gather DMA).",
      "`CMA (Contiguous Memory Allocator)`: Dành sẵn vùng nhớ vật lý lớn (hàng chục–trăm MB) cho Camera/GPU/Video Codec dùng DMA; khi không dùng DMA, Linux vẫn tận dụng vùng này cho movable pages."
    ],
    keywords: ["Physically Contiguous", "SLUB", "GFP_KERNEL vs GFP_ATOMIC", "CMA", "DMA"],
    followup: "Tại sao trong Interrupt Handler phải dùng `GFP_ATOMIC` thay vì `GFP_KERNEL`? (Vì `GFP_KERNEL` có thể sleep để reclaim RAM, mà interrupt context không có process context để schedule/sleep → Kernel Panic!)."
  },
  {
    id: "qa-linux-3",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Expert",
    question: "Linux có phải Real-Time OS không? `PREEMPT_RT` thay đổi gì trong Kernel để giảm độ trễ?",
    answer: [
      "Linux tiêu chuẩn là **Soft Real-Time** (tối ưu throughput, vẫn có các đoạn non-preemptible spinlock và hard IRQ kéo dài worst-case latency tới hàng chục ms).",
      "**PREEMPT_RT** (đã vào mainline từ Linux 6.12) biến Linux thành Hard/Deterministic RT gần chuẩn công nghiệp bằng 3 thay đổi chính:",
      "1) Chuyển phần lớn **Hard IRQ thành Threaded IRQ** (chạy như kernel thread, có thể bị preempt bởi RT task ưu tiên cao hơn).",
      "2) Biến `spinlock_t` thành **sleeping `rt_mutex`** hỗ trợ **Priority Inheritance (PI)** chống Priority Inversion.",
      "3) Kết hợp userspace tuning: `SCHED_FIFO`, `mlockall()`, `isolcpus`, `nohz_full`, và đo kiểm bằng `cyclictest`."
    ],
    keywords: ["PREEMPT_RT", "Threaded IRQ", "Priority Inheritance", "mlockall", "cyclictest"],
    followup: "Nếu app RT chạy trên Linux PREEMPT_RT nhưng vẫn bị spike latency 500µs ngẫu nhiên, bạn kiểm tra gì đầu tiên? (Page Fault do quên `mlockall`, CPU frequency scaling/cpuidle, SMM/firmware interrupt, hoặc gọi `malloc`/I/O trong RT loop)."
  },
  {
    id: "qa-linux-4",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    question: "Device Tree (`.dts`/`.dtb`) giải quyết vấn đề gì và cơ chế match Driver diễn ra ra sao?",
    answer: [
      "Trước đây thông tin phần cứng (địa chỉ thanh ghi, chân IRQ, GPIO) bị hard-code trong file C của kernel (`board-*.c`), khiến mỗi board phải build 1 kernel riêng.",
      "Device Tree tách mô tả phần cứng thành file `.dts` biên dịch sang `.dtb` (binary) do U-Boot truyền vào Kernel lúc boot.",
      "Cơ chế match: Kernel đọc thuộc tính `compatible = \"vendor,device\"` trong node DTB và so khớp với bảng `of_match_table` trong Platform/I2C/SPI Driver. Khi khớp, kernel gọi hàm `probe()` của driver."
    ],
    keywords: ["DTS/DTB", "compatible", "of_match_table", "probe()", "-EPROBE_DEFER"],
    followup: "Nếu driver A cần regulator từ driver B nhưng driver B chưa probe xong thì sao? (Driver A trả về `-EPROBE_DEFER`, kernel đưa vào hàng đợi và gọi lại `probe()` sau khi driver B sẵn sàng)."
  },
  {
    id: "qa-linux-5",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    question: "Giải thích Top Half và Bottom Half trong Linux Interrupt Handling. Khi nào dùng Workqueue vs Threaded IRQ?",
    answer: [
      "**Top Half (Hard IRQ)**: Chạy cực nhanh ở atomic context (tắt ngắt trên CPU hiện tại), chỉ đọc thanh ghi trạng thái/ACK phần cứng và lưu dữ liệu tối thiểu. **Cấm sleep**.",
      "**Bottom Half**: Xử lý công việc nặng ở thời điểm sau đó: **Softirq / Tasklet** (vẫn ở atomic context, không sleep, dùng cho network stack) vs **Workqueue / Threaded IRQ** (chạy trong kernel thread context → **được phép sleep, dùng mutex, gọi I2C/SPI**).",
      "Hiện đại ưu tiên `request_threaded_irq()` (gộp Top Half + Thread handler sạch sẽ, thân thiện với PREEMPT_RT)."
    ],
    keywords: ["Atomic Context", "Softirq", "Workqueue", "request_threaded_irq", "No Sleep"],
    followup: "Tại sao `mutex_lock()` bị cấm trong Top Half nhưng `spin_lock_irqsave()` lại dùng được? (Mutex có thể đưa task vào sleep; spinlock busy-wait và tắt local IRQ để tránh deadlock ngay trên cùng 1 CPU)."
  },
  {
    id: "qa-linux-6",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    question: "Trong Yocto Project, phân biệt `DEPENDS` vs `RDEPENDS`, `.bb` vs `.bbappend`, và `sstate-cache` hoạt động thế nào?",
    answer: [
      "`DEPENDS`: Thư viện/tool cần lúc **build-time** (header, compiler, cmake) để biên dịch recipe hiện tại.",
      "`RDEPENDS:${PN}`: Gói cần có lúc **runtime** trong RootFS trên board (shared library, python runtime, daemon).",
      "`.bb` là recipe gốc; `.bbappend` nằm ở layer ưu tiên cao hơn dùng để **patch/override** recipe gốc mà không sửa trực tiếp upstream layer.",
      "`sstate-cache` (Shared State Cache): Hash toàn bộ input/biến/metadata của mỗi task (`do_compile`, `do_package`...). Nếu hash khớp trên CI/server, BitBake tải sẵn artifact về thay vì build lại từ đầu (giảm thời gian build từ hàng giờ xuống vài phút)."
    ],
    keywords: ["DEPENDS vs RDEPENDS", "bbappend", "sstate-cache", "devtool", "Sysroot"],
    followup: "Làm sao biết một biến BitBake cuối cùng có giá trị là gì và bị file nào ghi đè? (Chạy `bitbake -e <recipe> | grep -E '^VAR='` — nó in ra toàn bộ lịch sử gán biến theo từng file!)."
  },
  {
    id: "qa-linux-7",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    question: "Phân biệt Zombie process và Orphan process trong Linux. Cách xử lý Zombie?",
    answer: [
      "**Zombie (`Z` state)**: Process con đã kết thúc (`exit`) nhưng process cha chưa gọi `wait()`/`waitpid()` để đọc exit status. Nó không tốn RAM/CPU nhưng vẫn chiếm 1 **PID slot** trong process table.",
      "**Orphan**: Process cha chết trước process con → process con được `init`/`systemd` (PID 1) nhận nuôi và tự động thu dọn khi kết thúc.",
      "Cách xử lý Zombie: Cha bắt tín hiệu `SIGCHLD` và gọi `waitpid(-1, &status, WNOHANG)` trong vòng lặp, hoặc đặt `SIGCHLD` thành `SIG_IGN`."
    ],
    keywords: ["SIGCHLD", "waitpid(WNOHANG)", "PID Table Exhaustion", "PID 1 Reparenting"],
    followup: "`kill -9` có giết được Zombie process không? (KHÔNG! Vì nó đã chết sẵn rồi; chỉ có cha nó gọi `wait()` hoặc giết process cha để PID 1 dọn hộ)."
  },

  // ==================== AUTOMOTIVE ====================
  {
    id: "qa-auto-1",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Senior",
    question: "Cơ chế Arbitration (phân xử xung đột) trên bus CAN hoạt động như thế nào?",
    answer: [
      "CAN sử dụng cơ chế **CSMA/CD + AMP (Arbitration on Message Priority)** không phá hủy gói tin (non-destructive).",
      "Trên bus CAN, bit `0` là **Dominant** (mức áp chênh lệch ~2V), bit `1` là **Recessive** (~0V). Nếu 2 ECU cùng truyền: ECU nào gửi `1` nhưng đọc lại trên bus thấy `0` sẽ lập tức nhận biết thua cuộc và chuyển sang chế độ chỉ lắng nghe (Listen).",
      "ECU có **Message ID nhỏ hơn** sẽ thắng và tiếp tục truyền trọn vẹn frame mà không bị mất thời gian truyền lại."
    ],
    keywords: ["Non-destructive Arbitration", "Dominant (0) vs Recessive (1)", "Lower ID = Higher Priority"],
    followup: "Điều gì xảy ra nếu 2 ECU cùng phát 1 CAN ID giống hệt nhau nhưng khác Data? (Cả 2 cùng thắng pha Arbitration, đụng độ ở pha Data → sinh Bit Error → tăng TEC → có thể dẫn tới Bus-Off!)."
  },
  {
    id: "qa-auto-2",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Senior",
    question: "CAN-FD khác CAN cổ điển (Classic CAN) ở những điểm nào?",
    answer: [
      "**Payload lớn hơn 8 lần**: từ tối đa **8 bytes** lên **64 bytes** (DLC 9..15 ánh xạ sang 12, 16, 20, 24, 32, 48, 64 bytes).",
      "**Dual Bitrate (BRS — Bit Rate Switch)**: Pha Arbitration vẫn giữ tốc độ thấp (thường 500 kbps để đảm bảo propagation delay trên dây), nhưng sang pha Data có thể tăng tốc lên **2–5 Mbps (tối đa 8 Mbps)**.",
      "**CRC mạnh hơn**: dùng CRC 17-bit (≤16B) hoặc 21-bit (>16B) kèm Stuff Bit Count để đảm bảo độ tin cậy cao hơn trên frame dài."
    ],
    keywords: ["64-byte Payload", "BRS (Bit Rate Switch)", "FDF Bit", "CRC 17/21-bit"],
    followup: "Node Classic CAN có gắn chung bus với CAN-FD được không? (KHÔNG! Node Classic CAN không hiểu bit FDF và tốc độ BRS nên sẽ báo Error Frame phá hỏng toàn bus)."
  },
  {
    id: "qa-auto-3",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Expert",
    question: "So sánh AUTOSAR Classic và AUTOSAR Adaptive. Tại sao xe hiện đại (SDV) cần cả hai?",
    answer: [
      "**Classic**: Viết bằng C, chạy trên MCU với OSEK RTOS, cấu hình tĩnh lúc biên dịch (ARXML → C code), giao tiếp Signal-based (CAN/LIN), tối ưu cho Hard Real-Time (µs) và ASIL-D (phanh ABS, túi khí, động cơ, Zone Controller).",
      "**Adaptive**: Viết bằng Modern C++14/17, chạy trên POSIX OS (Embedded Linux/QNX) trên SoC đa nhân, **Service-Oriented Architecture (SOA)** qua SOME/IP hoặc DDS, hỗ trợ cấp phát động/cập nhật từng app qua OTA linh hoạt → dùng cho ADAS, Autonomous, IVI, Central Compute.",
      "Kiến trúc SDV hiện đại kết hợp: **Central HPC (Adaptive)** tính toán AI/dịch vụ ↔ **Zone/Actuator ECUs (Classic)** điều khiển cảm biến & cơ cấu chấp hành."
    ],
    keywords: ["Signal-based vs SOA", "OSEK vs POSIX", "ara::com / ara::exec", "SDV Zonal Architecture"],
    followup: "Trong Adaptive AUTOSAR, `ara::phm` làm nhiệm vụ gì? (Platform Health Management: giám sát Alive, Deadline và Logical Supervision của các Adaptive App và phối hợp với Watchdog)."
  },
  {
    id: "qa-auto-4",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Senior",
    question: "Giải thích kiến trúc SOME/IP và phân biệt Method, Event và Field.",
    answer: [
      "**SOME/IP** (Scalable service-Oriented MiddlewarE over IP) là giao thức middleware chạy trên UDP/TCP của Automotive Ethernet.",
      "**SOME/IP-SD (Service Discovery)** chạy trên UDP Multicast (port 30490) giúp Server quảng bá (`OfferService`) và Client tìm kiếm/đăng ký (`FindService`, `SubscribeEventGroup`).",
      "**Method**: RPC kiểu Request/Response hoặc Fire&Forget (không cần trả lời).",
      "**Event**: Pub/Sub một chiều từ Server bắn khi có thay đổi hoặc theo chu kỳ.",
      "**Field**: Biểu diễn một trạng thái (có Getter, Setter và Notifier; ngay khi Client subscribe sẽ nhận ngay giá trị hiện tại — Initial Event)."
    ],
    keywords: ["SOME/IP-SD", "Method / Event / Field", "Initial Event", "vsomeip", "UDP/TCP"],
    followup: "Khi nào trong SOME/IP dùng TCP thay vì UDP? (Khi payload lớn vượt MTU 1500B cần truyền tin cậy không mất gói, hoặc dùng SOME/IP-TP để phân mảnh trên UDP nếu cần độ trễ thấp hơn TCP)."
  },
  {
    id: "qa-auto-5",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Senior",
    question: "Mô tả quy trình Flash Firmware một ECU bằng giao thức UDS (ISO 14229)?",
    answer: [
      "1) `0x10 0x03` (Extended Session) → Kiểm tra điều kiện (xe đứng yên, điện áp pin ổn) → `0x85` tắt lưu DTC & `0x28` tắt truyền CAN thường.",
      "2) `0x10 0x02` (Programming Session) → ECU nhảy vào Bootloader.",
      "3) `0x27` (SecurityAccess): Tester gửi Request Seed → tính Key bằng thuật toán bí mật → gửi Send Key để mở khóa.",
      "4) `0x31` (RoutineControl): Xóa vùng nhớ Flash (`EraseMemory`).",
      "5) `0x34` (RequestDownload) → lặp `0x36` (TransferData với block sequence counter) → `0x37` (RequestTransferExit).",
      "6) `0x31` (CheckMemory / Verify Signature) → `0x11 0x01` (HardReset) để khởi động firmware mới."
    ],
    keywords: ["0x10 Session", "0x27 Seed-Key", "0x34/0x36/0x37", "NRC 0x78 ResponsePending", "ISO-TP / DoIP"],
    followup: "Nếu xóa Flash mất 3 giây trong khi P2 timeout chỉ là 50ms thì sao? (ECU phải gửi liên tục Negative Response `0x7F [SID] 0x78` — ResponsePending để báo Tester chờ theo P2* timeout)."
  },
  {
    id: "qa-auto-6",
    domain: "automotive",
    domainLabel: "Automotive",
    level: "Expert",
    question: "FFI (Freedom From Interference) trong ISO 26262 là gì? Làm sao chạy app QM (Linux) chung SoC với app ASIL-B (Cluster)?",
    answer: [
      "**FFI** đảm bảo rằng lỗi xảy ra ở phần mềm mức an toàn thấp hơn (QM — như Linux IVI bị crash, leak RAM, loop vô hạn) **không bao giờ** gây ảnh hưởng dây chuyền tới phần mềm mức ASIL cao hơn (Cluster/Telltale).",
      "Phải chứng minh cách ly trên 3 trục: **Memory** (Type-1 Hypervisor + MMU/SMMU tách biệt hoàn toàn RAM & DMA), **Timing** (tách riêng CPU core hoặc static time partitioning + Watchdog), và **Communication** (E2E Protection: CRC + Alive Counter + Timeout trên mọi kênh IPC/CAN).",
      "Nếu không thể chứng minh FFI giữa 2 component → cả 2 đều phải phát triển theo mức ASIL cao nhất (tốn chi phí gấp nhiều lần)."
    ],
    keywords: ["FFI", "Mixed-Criticality", "Type-1 Hypervisor", "MMU/SMMU", "E2E CRC + Alive Counter"],
    followup: "ASIL Decomposition (vd: ASIL-D = ASIL-B(D) + ASIL-B(D)) yêu cầu điều kiện tiên quyết gì? (Tính độc lập — Independence: không có Common Cause Failure, tách biệt phần mềm/phần cứng hoặc dùng kênh monitor độc lập)."
  },

  // ==================== SYSTEM ARCHITECTURE & DEBUGGING ====================
  {
    id: "qa-sys-1",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    question: "So sánh các cơ chế IPC trên Embedded Linux: Pipe, Unix Socket, POSIX MQ, Shared Memory, D-Bus và Binder.",
    answer: [
      "**Shared Memory (`shm_open`/`memfd`) + Atomics/Futex**: Nhanh nhất (~1–3 µs, zero-copy) nhưng tự phải lo đồng bộ (ring buffer). Dùng cho Camera/Lidar/Audio/ADAS.",
      "**Unix Domain Socket**: Rất nhanh (~15–30 µs), hỗ trợ truyền File Descriptor (`SCM_RIGHTS`), API giống TCP/UDP, hỗ trợ `epoll`. Dùng cho microservice local & `vsomeip`.",
      "**Android Binder**: Chỉ 1 lần copy qua kernel mmap, hỗ trợ định danh UID/PID bảo mật và RPC sync. Dùng chủ đạo trong AAOS.",
      "**D-Bus**: Độ trễ cao (đi qua `dbus-daemon` trung gian, serialize nặng) → chỉ dùng cho control plane tần suất thấp (Bluetooth/Systemd/Settings)."
    ],
    keywords: ["Zero-Copy SHM", "SCM_RIGHTS", "1-Copy Binder", "D-Bus Broker Overhead"],
    followup: "Nếu Process A đang giữ một POSIX mutex trong Shared Memory rồi bất ngờ bị `kill -9` (crash) thì Process B có bị deadlock vĩnh viễn không? (Có, nếu không cấu hình `PTHREAD_MUTEX_ROBUST` để nhận mã `EOWNERDEAD` và gọi `pthread_mutex_consistent()`!)."
  },
  {
    id: "qa-sys-2",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    question: "Ứng dụng C++ trên xe thỉnh thoảng bị tăng RAM chậm (Memory Leak) hoặc Crash ngẫu nhiên sau 10 tiếng chạy. Quy trình điều tra của bạn là gì?",
    answer: [
      "**Với Crash ngẫu nhiên**: Bật `core_pattern` lưu Core Dump (hoặc `systemd-coredump`), đối chiếu với binary `-dbg` khớp Build-ID trên máy host bằng `gdb-multiarch` (`bt full`, `info threads`, `info registers`). Chạy stress test lại với **ASan/UBSan** để bắt chính xác dòng code Use-After-Free / Buffer Overflow.",
      "**Với Memory Leak dài hạn**: Theo dõi `VmRSS` trong `/proc/<pid>/status` và `pmap -x <pid>` xem tăng ở Heap, Stack hay Mmap/FD (`/proc/<pid>/fd`). Sau đó chạy **Valgrind/Massif**, **Heaptrack**, hoặc **LeakSanitizer (LSan)** để tìm stack trace cấp phát tăng trưởng theo thời gian."
    ],
    keywords: ["Core Dump + Build-ID", "ASan / LSan", "Heaptrack", "/proc/<pid>/status", "pmap"],
    followup: "Nếu `VmRSS` không tăng nhưng app vẫn báo lỗi `Too many open files` thì lỗi ở đâu? (File Descriptor leak — quên `close()` socket/file/timerfd; kiểm tra bằng `ls -l /proc/<pid>/fd | wc -l`)."
  },
  {
    id: "qa-sys-3",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    question: "Giải thích sự khác nhau giữa `select`, `poll` và `epoll` (Level-Triggered vs Edge-Triggered).",
    answer: [
      "`select`: Giới hạn cứng 1024 fds (`FD_SETSIZE`), mỗi lần gọi phải copy toàn bộ bitmask từ user sang kernel và duyệt O(N).",
      "`poll`: Bỏ giới hạn 1024 fds nhưng vẫn copy mảng `pollfd` và duyệt O(N) mỗi lần gọi.",
      "`epoll`: Quản lý fd bằng Red-Black Tree trong kernel và trả về danh sách fd sẵn sàng trong O(1) — chuẩn công nghiệp cho high-concurrency C++ Linux server/daemon.",
      "**Level-Triggered (LT)**: Báo liên tục chừng nào buffer còn dữ liệu (dễ code, an toàn). **Edge-Triggered (ET)**: Chỉ báo đúng 1 lần khi trạng thái chuyển từ rỗng → có dữ liệu (bắt buộc dùng `O_NONBLOCK` + đọc loop tới `EAGAIN`)."
    ],
    keywords: ["O(1) Ready List", "FD_SETSIZE 1024", "EPOLLET + O_NONBLOCK", "EAGAIN"],
    followup: "Làm sao gom cả tín hiệu POSIX Signal (`SIGTERM`), Timer định kỳ và SocketCAN vào chung 1 vòng lặp `epoll_wait`? (Dùng `signalfd`, `timerfd_create`, và `eventfd` — mọi thứ trong Linux đều là File Descriptor!)."
  },
  {
    id: "qa-sys-4",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Expert",
    question: "Hệ thống Linux trên board bị 100% CPU hoặc bị treo (Deadlock) trên hiện trường nhưng không được reboot ngay. Bạn dùng công cụ gì để bắt tại trận?",
    answer: [
      "**100% CPU**: Chạy `top -H -p <pid>` để xác định chính xác TID (thread) nào đang ăn CPU → dùng `perf top -t <tid>` hoặc `perf record -g -t <tid> -- sleep 10` để xem đúng hàm C++ nào đang chạy vòng lặp nóng.",
      "**Deadlock / Hang**: Dùng `gdb -batch -ex 'thread apply all bt' -p <pid>` để dump toàn bộ call stack của tất cả các thread trong 1 giây → tìm các thread đang kẹt ở `__lll_lock_wait` / `futex` và xem chúng đang giữ/chờ mutex nào.",
      "**Kẹt Syscall / I/O**: Chạy `strace -f -T -p <pid>` hoặc đọc `/proc/<pid>/task/<tid>/wchan` & `stack`."
    ],
    keywords: ["top -H", "perf record -g", "thread apply all bt", "futex", "strace -f -T"],
    followup: "Sự khác biệt cơ bản giữa `strace` và `perf` về mặt ảnh hưởng hiệu năng? (`strace` dùng `ptrace` chặn mọi syscall nên làm chậm app 10–50x, chỉ dùng ngắn hạn; `perf` dùng hardware PMU sampling nên overhead rất thấp < 1–3%)."
  },
  {
    id: "qa-sys-5",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    question: "Các loại UML Diagram chính được chia nhóm thế nào? Trong dự án Automotive (ASPICE SWE.2 / SWE.3), bạn chọn sơ đồ nào cho từng giai đoạn?",
    answer: [
      "UML chia thành 2 nhóm: **Structural (Cấu trúc tĩnh — 'What')**: Class, Component, Deployment, Package, Composite, Object; và **Behavioral (Hành vi động — 'How/When')**: Sequence, State Machine, Activity, Use Case, Timing, Communication.",
      "**SWE.2 (Software Architecture)**: Dùng **Component Diagram** (khối phần mềm & Provided/Required Interface), **Deployment Diagram** (ánh xạ SW lên SoC/MCU/VM/Hypervisor), và **Sequence Diagram** (tương tác động IPC/SOME-IP giữa các component).",
      "**SWE.3 (Detailed Design)**: Dùng **Class Diagram** (cấu trúc lớp OOP C++), **State Machine Diagram** (vòng đời ECU/Power Mode/ADAS/Error State), và **Activity Diagram** (luồng thuật toán có nhánh song song Fork/Join)."
    ],
    keywords: ["Structural vs Behavioral", "ASPICE SWE.2 / SWE.3", "Component / Deployment", "Sequence / State Machine"],
    followup: "Khi nào nên dùng **Timing Diagram** thay vì Sequence Diagram? (Khi cần chứng minh ràng buộc thời gian cứng tuyệt đối theo ms/µs như Cold Boot < 2s, Watchdog timeout, hoặc phân tích Priority Inversion trên RTOS)."
  },
  {
    id: "qa-sys-6",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    question: "Trong UML Class Diagram, phân biệt **Composition**, **Aggregation**, **Association** và **Dependency** khi ánh xạ sang C++?",
    answer: [
      "**Composition (`◆───` thoi đen — Sở hữu chặt)**: Object con là một phần sống chết cùng Object cha (cha destroy → con destroy). Trong C++: biến thành viên by value (`RingBuffer buf_;`) hoặc `std::unique_ptr<T>`.",
      "**Aggregation (`◇───` thoi trắng — Sở hữu lỏng)**: Object con được truyền từ ngoài vào và vẫn tiếp tục tồn tại khi cha bị hủy. Trong C++: raw pointer `T*`, reference `T&`, hoặc `std::shared_ptr<T>` dùng chung.",
      "**Dependency (`┄┄┄>` nét đứt — Phụ thuộc tạm thời)**: Chỉ dùng làm kiểu tham số hàm hoặc biến cục bộ trong 1 method (`void send(const CanFrame& f)`), không lưu làm member của class."
    ],
    keywords: ["Composition (unique_ptr)", "Aggregation (T* / T&)", "Dependency (method param)", "Ownership Lifecycle"],
    followup: "Mũi tên nét liền tam giác rỗng (`──▷`) khác gì mũi tên nét đứt tam giác rỗng (`┄┄▷`)? (Nét liền = **Inheritance/Generalization** kế thừa class cụ thể; nét đứt = **Realization** implement interface thuần ảo `= 0`)."
  },
  {
    id: "qa-sys-7",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    question: "Khi nào nên chọn **State Machine Diagram** thay vì **Activity Diagram** hoặc **Sequence Diagram**?",
    answer: [
      "Chọn **State Machine Diagram** khi hành vi của **1 thực thể đơn lẻ** phụ thuộc vào **trạng thái hiện tại** và thay đổi khi nhận **Event** (có thể kèm `[Guard]` và `entry/do/exit` action) — ví dụ: ECU Power Mode (Sleep/Run/Shutdown), CAN Bus-Off, UDS Session, ADAS Mode.",
      "Chọn **Activity Diagram** khi mô tả **luồng xử lý quy trình / thuật toán** từ điểm bắt đầu đến kết thúc, có rẽ nhánh quyết định và luồng song song (**Fork/Join**, **Swimlanes**) — ví dụ: OTA Update A/B Partition, Boot pipeline.",
      "Chọn **Sequence Diagram** khi trọng tâm là **thứ tự trao đổi thông điệp qua lại giữa nhiều thực thể/process** theo thời gian — ví dụ: bắt tay SOME/IP-SD, UDS Flashing, QNX Resource Manager `open()`."
    ],
    keywords: ["State-Driven (1 Entity)", "Flow/Parallel Fork-Join", "Multi-Entity Message Order"],
    followup: "Trong ISO 26262, vẽ State Machine Diagram cho tính năng an toàn bắt buộc phải chú ý điều gì? (Phải định nghĩa rõ **Initial State**, **Fault / Safe State**, và xử lý mọi **Unexpected Event** để không rơi vào trạng thái không xác định)."
  },

  // ==================== QNX RTOS & QNX HYPERVISOR ====================
  {
    id: "qa-qnx-1",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    question: "Điểm khác biệt kiến trúc cốt lõi giữa QNX Microkernel (`procnto`) và Linux Monolithic Kernel là gì?",
    answer: [
      "Trong **Linux (Monolithic)**, toàn bộ Driver, FileSystem, Network Stack chạy chung ở Kernel Space (Ring 0) — một bug null-pointer trong driver gây **Kernel Panic** sập toàn hệ thống.",
      "Trong **QNX (Microkernel)**, chỉ có Microkernel (`nto`: IPC, Thread Scheduler, HW Interrupt Dispatch) chạy ở Ring 0 và gắn chung với Process Manager (`proc`) tạo thành `procnto` (PID 1).",
      "Mọi Driver (Resource Manager), FileSystem (`devb-*`), Network (`io-sock`), Pipe, MQueue đều chạy ở **User Space** trong vùng nhớ MMU tách biệt — driver crash chỉ cần restart đúng tiến trình đó (`slay` + chạy lại) mà không ảnh hưởng toàn xe."
    ],
    keywords: ["procnto (PID 1)", "User-Space Drivers", "Fault Isolation", "Fully Preemptible Microkernel"],
    followup: "Khi thread gọi Kernel Call (vd: `MsgSend`), nó có bị mất priority hay không thể bị preempt không? (KHÔNG! Thread đổi sang kernel stack nhưng giữ nguyên Priority P và hoàn toàn có thể bị preempt bởi thread ưu tiên cao hơn hoặc IRQ)."
  },
  {
    id: "qa-qnx-2",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    question: "Giải thích nguyên tắc lập lịch Thread-Centric trong QNX (thang độ ưu tiên 0–255) và cách tránh Priority Inversion?",
    answer: [
      "**QNX chỉ lập lịch Thread, hoàn toàn KHÔNG lập lịch Process** — không chia công bằng theo process; thread có priority cao nhất đang READY luôn chiếm CPU ngay lập tức (Preemptive).",
      "Thang ưu tiên từ **0 (Idle thread)** tới **255** (mức `10` là mặc định; trên `63` yêu cầu ability `PROCMGR_AID_PRIORITY`). Hỗ trợ `SCHED_FIFO`, `SCHED_RR`, và `SCHED_SPORADIC`.",
      "Chống Priority Inversion: QNX tích hợp **Priority Inheritance (PI)** tự động ở cả **Mutex** lẫn **QNX Message Passing (`MsgSend`/`MsgReceive`)** — khi thread ưu tiên cao gửi message tới server ưu tiên thấp, server tự động được nâng priority bằng client trong lúc xử lý!"
    ],
    keywords: ["Thread-Centric", "Priority 0–255", "SCHED_FIFO / RR", "Message Passing PI"],
    followup: "Lệnh `on -p 25 ./app` trên QNX gán priority 25 cho cả process hay cho cái gì? (Chỉ gán cho **thread đầu tiên — main thread** của process đó)."
  },
  {
    id: "qa-qnx-3",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    question: "Resource Manager trong QNX hoạt động ra sao? Phân tích 2 pha giao tiếp từ `open()` tới `read()`/`write()`.",
    answer: [
      "**Resource Manager (RM)** là tiến trình User Space đăng ký quản lý 1 đường dẫn (`/dev/ser1`, `/dev/can0`) với `procnto` và cung cấp giao diện POSIX chuẩn (`open`, `read`, `write`, `devctl`).",
      "**Pha 1 — `open()` (2 chặng)**: Client gửi message hỏi `procnto` phân giải đường dẫn → nhận `{PID, chid}` của RM → gọi `ConnectAttach()` tạo `fd` → gửi `_IO_CONNECT` tới RM để kiểm tra quyền và cấp phát OCB (Open Control Block).",
      "**Pha 2 — `read()`/`write()` (Trực tiếp, Zero-Intermediary)**: Client gọi `MsgSend()` thẳng tới RM thông qua `fd` mà **không cần đi qua `procnto`** nữa → hiệu năng rất cao."
    ],
    keywords: ["Pathname Space", "ConnectAttach", "OCB", "Zero-Intermediary MsgSend", "iofunc_*"],
    followup: "Làm sao phân rã quyền Root cho một Hardware Resource Manager trên QNX để tăng bảo mật? (Dùng `procmgr_ability()` cấp đúng `PROCMGR_AID_INTERRUPT` và `PROCMGR_AID_MEM_PHYS`, sau đó drop xuống non-root UID + áp dụng `secpol`)."
  },
  {
    id: "qa-qnx-4",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Expert",
    question: "Bài toán đa hợp đầu nhận (Multiplexing): Làm sao 1 thread QNX vừa nhận `MsgSend`, vừa nhận POSIX `mqueue`, Socket và Timer cùng lúc?",
    answer: [
      "Một thread không thể block đồng thời trên `mq_receive()`, `poll()`, và `MsgReceive()`.",
      "Giải pháp chuẩn QNX (Single-Threaded Multiplexing): Biến mọi nguồn sự kiện POSIX thành **QNX Pulse (`SIGEV_PULSE`)** (non-blocking, payload 8-bit code + 64-bit value) đẩy về **cùng 1 Channel (`chid`)** và chỉ block tại **1 điểm duy nhất là `MsgReceive()`**.",
      "Cụ thể: dùng `mq_notify(mqd, &sev)` cho POSIX MQ, `ionotify(fd, _NOTIFY_ACTION_POLLARM, ...)` cho Socket/Pipe/Serial, và `timer_create(..., &sev)` cho Timer. Khi `MsgReceive()` trả về `rcvid == 0` thì đó là Pulse; `rcvid > 0` là Sync Message cần `MsgReply()`."
    ],
    keywords: ["QNX Pulse", "SIGEV_PULSE", "mq_notify (one-shot)", "ionotify", "Single MsgReceive Loop"],
    followup: "Lỗi kinh điển nhất khi dùng `mq_notify()` với Pulse là gì? (`mq_notify()` là **one-shot**, phải đăng ký lại `mq_notify()` và đọc cạn queue ở chế độ `O_NONBLOCK` tới `EAGAIN`, nếu không sẽ mất mọi thông báo sau đó!)."
  },
  {
    id: "qa-qnx-5",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    question: "Cách xử lý POSIX Signal an toàn trong ứng dụng QNX Multi-Threaded là gì?",
    answer: [
      "Tránh dùng async signal handler (`sigaction`) vì signal có thể ngắt bất kỳ thread nào đang giữ mutex/malloc (dễ deadlock vì chỉ hàm async-signal-safe mới được gọi trong handler).",
      "Chuẩn QNX: Ngay ở `main()` (trước khi tạo các worker thread), dùng `pthread_sigmask(SIG_BLOCK, &set, NULL)` để **che (mask)** các signal đó trên toàn bộ các thread con (kế thừa signal mask).",
      "Tạo **1 thread chuyên biệt** gọi hàm đồng bộ `sigwaitinfo(&set, &info)` để chờ và xử lý signal an toàn như code C++ bình thường (được dùng mutex, logging, MsgSend thoải mái)."
    ],
    keywords: ["pthread_sigmask", "sigwaitinfo()", "Async-Signal-Safe", "Dedicated Signal Thread"],
    followup: "Tại sao `pthread_sigmask()` phải gọi trước `pthread_create()`? (Vì thread mới tạo sẽ tự động kế thừa signal mask của thread cha; nếu tạo sau thì signal vẫn có thể lọt vào worker thread)."
  },
  {
    id: "qa-qnx-6",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Expert",
    question: "Kiến trúc QNX Hypervisor hoạt động như thế nào? Phân biệt với Machine Emulator (QEMU) và giải thích vai trò tiến trình `qvm`.",
    answer: [
      "Khác với Machine Emulator (dịch phần mềm từng lệnh CPU rất chậm), **QNX Hypervisor** là **Type-1 Microkernel-based Hypervisor**: 99%+ lệnh của Guest OS (Linux/Android/QNX) chạy **trực tiếp trên bare-metal CPU** nhờ phần cứng ảo hóa (ARM EL2 / Stage-2 Page Tables hoặc Intel VT-x/EPT).",
      "Mỗi máy ảo Guest được quản lý bởi 1 tiến trình **`qvm`** độc lập chạy ở User Space trên QNX Host; mỗi **vCPU** của Guest thực chất là 1 **QNX Thread** được lập lịch bởi Microkernel.",
      "Chỉ khi Guest chạm vào lệnh đặc quyền, thanh ghi ảo hoặc MMIO ảo mới xảy ra **Trap (Guest Exit)** chuyển điều khiển lên EL2/`qvm` để xử lý rồi VM-Entry quay lại Guest."
    ],
    keywords: ["Type-1 Microkernel Hypervisor", "qvm Process", "vCPU = QNX Thread", "ARM EL2 / Stage-2", "Trap / Guest Exit"],
    followup: "Hiện tượng **Spinlock Holder Preemption** trong Hypervisor là gì và cách giảm thiểu? (vCPU giữ spinlock bị Host preempt khiến vCPU khác quay vòng đốt CPU → khắc phục bằng **CPU Core Pinning / Clustering** và **Compressed Priorities**)."
  },
  {
    id: "qa-qnx-7",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Expert",
    question: "So sánh 3 cơ chế ảo hóa thiết bị trong QNX Hypervisor: Emulated (`vdev`), Para-virtualized (`VirtIO`), và Pass-through.",
    answer: [
      "**Emulated (`vdev-*`)**: Giả lập hoàn toàn thanh ghi phần cứng thật bằng phần mềm; Guest dùng driver gốc không cần sửa, nhưng mỗi lần đọc/ghi thanh ghi đều gây **Trap-and-Emulate** → độ trễ cao, chỉ dùng cho thiết bị chậm (UART/Timer).",
      "**Para-virtualized (`VirtIO` / `vdev-virtio-*`)**: Guest biết mình đang chạy ảo hóa và dùng driver VirtIO giao tiếp qua **Virtqueue (Ring Buffer)** → gom nhiều yêu cầu, giảm mạnh số lần Trap, chia sẻ tốt 1 thiết bị vật lý (NIC, Block, GPU, Audio) cho nhiều VM.",
      "**Pass-through**: Gán thẳng thiết bị vật lý (địa chỉ MMIO HPA→GPA + IRQ) cho 1 Guest duy nhất → hiệu năng gần **100% bare-metal**, nhưng không chia sẻ được và **bắt buộc dùng IOMMU/SMMU** để cô lập DMA bảo vệ RAM của Host."
    ],
    keywords: ["Trap-and-Emulate", "VirtIO / Virtqueue", "Pass-through", "IOMMU / SMMU DMA Isolation"],
    followup: "Giữa 2 VM (ví dụ: Linux IVI và QNX ADAS) cần truyền luồng Video Camera 4K tốc độ cao thì dùng cơ chế nào của QNX Hypervisor? (Dùng **`vdev-shmem`** — Zero-Copy Shared Memory cho Data Plane kết hợp **Virtual Interrupt Notifications** hoặc **VirtIO-Net** cho Control Plane!)."
  },
  {
    id: "qa-qnx-8",
    domain: "qnx",
    domainLabel: "QNX & Hypervisor",
    level: "Senior",
    question: "Trình bày 4 giai đoạn Boot của QNX và vai trò sống còn của `syspage` (System Page).",
    answer: [
      "4 giai đoạn: **1) ROM / Bootloader** (U-Boot/UEFI) → **2) IPL** (Initial Program Loader — nạp IFS image vào RAM) → **3) Startup** (khởi tạo phần cứng SoC tối thiểu và xây dựng `syspage`) → **4) `procnto` + Boot Script** (khởi chạy Drivers `devc-*`, `io-sock`, và các ứng dụng RT).",
      "**`syspage` (System Page)** là cấu trúc dữ liệu chỉ đọc mô tả toàn bộ tài nguyên phần cứng (số core CPU, bản đồ RAM, interrupt controller, clocks, cache) do Startup tạo ra rồi chuyển cho `procnto`.",
      "Nhờ `syspage`, bản thân `procnto` hoàn toàn độc lập với bo mạch cụ thể (tương đương vai trò của Device Tree `.dtb` trên Embedded Linux)."
    ],
    keywords: ["IPL", "IFS Image", "Startup", "syspage", "Boot Script"],
    followup: "Khi cần chạy dịch vụ `pipe` hay `dumper` trên QNX, chúng có sẵn trong kernel không? (KHÔNG! QNX theo triết lý **Pay-As-You-Go** — chúng là các tiến trình dịch vụ User Space độc lập chỉ khởi chạy trong Boot Script khi hệ thống thực sự cần)."
  }
];

// ============================================================================
// QUICK DRILL QUIZ QUESTIONS (MULTIPLE CHOICE SCENARIOS)
// ============================================================================
window.QUIZ_QUESTIONS = [
  {
    id: "qz-1",
    domain: "cpp",
    question: "Nếu một class có Move Constructor nhưng KHÔNG đánh dấu `noexcept`, điều gì xảy ra khi `std::vector<T>` cần cấp phát lại bộ nhớ (reallocate)?",
    options: [
      "Compiler báo lỗi biên dịch (compile error)",
      "std::vector sẽ gọi Copy Constructor thay vì Move Constructor để đảm bảo Strong Exception Safety",
      "std::vector vẫn gọi Move Constructor bình thường",
      "Chương trình gọi std::terminate() ngay lập tức"
    ],
    correct: 1,
    explanation: "Để đảm bảo Strong Exception Guarantee, std::vector kiểm tra `std::is_nothrow_move_constructible<T>` (qua `std::move_if_noexcept`). Nếu Move có thể throw exception, vector bắt buộc phải COPY phần tử cũ."
  },
  {
    id: "qz-2",
    domain: "cpp",
    question: "Trên ARM64, dùng `volatile bool ready = false;` để đồng bộ giữa Producer thread và Consumer thread có an toàn không?",
    options: [
      "An toàn hoàn toàn vì volatile chống tối ưu compiler",
      "An toàn nếu chỉ có 1 producer và 1 consumer",
      "KHÔNG an toàn — volatile không tạo memory barrier (DMB) nên CPU vẫn có thể reorder lệnh đọc/ghi",
      "Chỉ an toàn khi biên dịch với -O0"
    ],
    correct: 2,
    explanation: "`volatile` không có ngữ nghĩa concurrency trong C++ Memory Model. Trên ARM64 (Weak Memory Model), phần cứng vẫn có thể reorder load/store. Bắt buộc dùng `std::atomic<bool>` với `acquire/release`."
  },
  {
    id: "qz-3",
    domain: "linux",
    question: "Trong một Linux Kernel Interrupt Handler (Top Half), lệnh nào sau đây GÂY NGUY HIỂM (Kernel Panic / Bug)?",
    options: [
      "kmalloc(64, GFP_ATOMIC)",
      "spin_lock_irqsave(&lock, flags)",
      "mutex_lock(&my_mutex)",
      "writel(val, reg_base + OFFSET)"
    ],
    correct: 2,
    explanation: "Top Half chạy trong atomic interrupt context — tuyệt đối CẤM gọi bất kỳ hàm nào có thể sleep như `mutex_lock()`, `msleep()`, `kmalloc(..., GFP_KERNEL)` hay `copy_to_user()`."
  },
  {
    id: "qz-4",
    domain: "linux",
    question: "Để ngăn chặn Page Fault gây spike latency hàng trăm microsecond trong tiến trình Real-Time C++ trên Linux, cần gọi syscall nào lúc khởi động?",
    options: [
      "mprotect(PROT_READ)",
      "mlockall(MCL_CURRENT | MCL_FUTURE)",
      "nice(-20)",
      "fsync(fd)"
    ],
    correct: 1,
    explanation: "`mlockall(MCL_CURRENT | MCL_FUTURE)` khóa toàn bộ trang nhớ hiện tại và tương lai của tiến trình vào RAM vật lý, ngăn swap và tránh minor/major page fault trong vòng lặp RT (kết hợp pre-fault stack)."
  },
  {
    id: "qz-5",
    domain: "automotive",
    question: "Trên bus CAN, ECU A gửi Message ID `0x105` và ECU B gửi Message ID `0x0F0` vào cùng 1 thời điểm. Kết quả là gì?",
    options: [
      "Cả 2 frame bị hỏng do đụng độ và phải đợi random backoff",
      "ECU A (0x105) thắng vì ID lớn hơn",
      "ECU B (0x0F0) thắng arbitration không mất thời gian; ECU A tự rút lui sang chế độ lắng nghe",
      "Bus lập tức rơi vào trạng thái Bus-Off"
    ],
    correct: 2,
    explanation: "Bit 0 là Dominant, bit 1 là Recessive. `0x0F0` có bit 0 xuất hiện sớm hơn `0x105` → `0x0F0` thắng arbitration non-destructive và truyền trọn vẹn."
  },
  {
    id: "qz-6",
    domain: "automotive",
    question: "Trong giao thức chẩn đoán UDS (ISO 14229), ECU trả về `7F 31 78` có ý nghĩa gì?",
    options: [
      "RoutineControl (0x31) bị từ chối do sai SecurityAccess",
      "RoutineControl (0x31) đã nhận đúng, đang xử lý lâu — Tester hãy chờ theo P2* timeout (ResponsePending)",
      "ECU bị lỗi bộ nhớ Flash không thể xóa",
      "Positive response của dịch vụ 0x31"
    ],
    correct: 1,
    explanation: "`0x7F` là Negative Response, `0x31` là SID của RoutineControl, và NRC `0x78` là `RequestCorrectlyReceived-ResponsePending` báo Tester không được timeout."
  },
  {
    id: "qz-7",
    domain: "automotive",
    question: "Điểm khác biệt cốt lõi giữa `Event` và `Field` trong SOME/IP là gì?",
    options: [
      "Event chạy trên TCP còn Field chạy trên UDP",
      "Field có trạng thái (Getter/Setter/Notifier) và gửi ngay Initial Event khi Client vừa subscribe",
      "Event chỉ dùng cho Classic AUTOSAR",
      "Field không hỗ trợ cơ chế Pub/Sub"
    ],
    correct: 1,
    explanation: "Field đại diện cho một property có trạng thái (Get/Set/Notify) và ngay khi Client subscribe sẽ nhận ngay giá trị hiện tại (Initial Event)."
  },
  {
    id: "qz-8",
    domain: "systems",
    question: "Khi dùng `epoll` ở chế độ Edge-Triggered (`EPOLLET`), lỗi kinh điển nào khiến chương trình bị treo (mất dữ liệu)?",
    options: [
      "Dùng hơn 1024 file descriptors",
      "Chỉ gọi `read()` 1 lần thay vì lặp `read()` với `O_NONBLOCK` cho tới khi gặp `EAGAIN`",
      "Gọi `epoll_wait` với timeout = -1",
      "Dùng chung với `timerfd`"
    ],
    correct: 1,
    explanation: "Edge-Triggered chỉ thông báo 1 lần khi có cạnh lên (buffer chuyển từ rỗng sang có dữ liệu). Nếu không đọc cạn tới `EAGAIN`, dữ liệu còn sót sẽ không bao giờ kích hoạt event nữa."
  },
  {
    id: "qz-9",
    domain: "linux",
    question: "Trong Yocto Project, `RDEPENDS:${PN}` khác gì so với `DEPENDS`?",
    options: [
      "RDEPENDS dành cho thư viện chạy lúc runtime trên RootFS của target; DEPENDS dành cho build-time",
      "RDEPENDS chỉ dùng cho Kernel module",
      "DEPENDS luôn tự động cài đặt gói đó vào RootFS cuối cùng",
      "Không có sự khác biệt, chỉ là tên gọi cũ và mới"
    ],
    correct: 0,
    explanation: "`DEPENDS` đảm bảo thư viện/header có sẵn trong sysroot lúc biên dịch; `RDEPENDS:${PN}` đảm bảo gói phụ thuộc được cài đặt vào RootFS khi chạy trên board."
  },
  {
    id: "qz-10",
    domain: "automotive",
    question: "Để bảo vệ bản tin CAN an toàn theo ISO 26262 chống mất gói, lặp gói và hỏng bit, AUTOSAR E2E Protection sử dụng cơ chế nào?",
    options: [
      "Chỉ cần dựa vào CRC phần cứng của CAN frame là đủ",
      "CRC tính ở tầng ứng dụng (kèm DataID) + Alive Counter tăng dần + Timeout check",
      "Gửi lặp lại mỗi frame 3 lần liên tiếp",
      "Chuyển toàn bộ sang TCP/IP"
    ],
    correct: 1,
    explanation: "CRC phần cứng của CAN chỉ bảo vệ trên dây dẫn, không phát hiện được lỗi phần mềm/treo ECU/lặp gói hay nhầm ID. E2E Protection bổ sung CRC (với DataID) + Alive Counter + Timeout check."
  },
  {
    id: "qz-11",
    domain: "qnx",
    question: "Trong QNX Neutrino, khi một Client thread gọi `read()` trên file descriptor đã `open()` tới một Resource Manager (`/dev/can0`), dữ liệu đi qua đâu?",
    options: [
      "Đi qua Process Manager (`procnto`) để phân giải lại đường dẫn mỗi lần đọc",
      "Gửi trực tiếp `MsgSend()` tới Resource Manager không qua trung gian (Zero-Intermediary)",
      "Copy qua một daemon trung gian giống D-Bus",
      "Chạy trực tiếp trong Kernel Space của driver"
    ],
    correct: 1,
    explanation: "Chỉ pha `open()` mới cần hỏi `procnto` phân giải đường dẫn lấy `{PID, chid}`. Sau khi đã có `fd`, mọi `read()`/`write()`/`devctl()` gửi thẳng `MsgSend()` tới Resource Manager."
  },
  {
    id: "qz-12",
    domain: "qnx",
    question: "Để 1 thread duy nhất trên QNX lắng nghe đồng thời cả `MsgSend()` nội bộ lẫn POSIX Message Queue (`mqueue`), kiến trúc chuẩn là gì?",
    options: [
      "Gọi luân phiên `mq_receive()` và `MsgReceive()` trong cùng 1 vòng lặp blocking",
      "Đăng ký `mq_notify()` với `SIGEV_PULSE` để biến sự kiện MQ thành QNX Pulse đưa về cùng 1 vòng lặp `MsgReceive()`",
      "Dùng `fork()` để tách thành 2 process",
      "Chuyển toàn bộ sang polling `usleep(1000)`"
    ],
    correct: 1,
    explanation: "QNX Pulse (`SIGEV_PULSE`) là cơ chế chuẩn để đa hợp (multiplex) POSIX MQ, Socket/Pipe (`ionotify`), và Timer về 1 điểm chờ `MsgReceive()` duy nhất (`rcvid == 0` là Pulse)."
  },
  {
    id: "qz-13",
    domain: "qnx",
    question: "Trong QNX Hypervisor, tại sao thiết bị **Pass-through** bắt buộc phải có phần cứng **IOMMU / SMMU**?",
    options: [
      "Để tăng tốc độ dịch lệnh CPU cho Guest",
      "Để ngăn Guest OS thực hiện DMA trái phép ghi đè vào bộ nhớ RAM của QNX Host hoặc các VM an toàn (ASIL) khác",
      "Để chạy được giao thức VirtIO",
      "Vì QNX Hypervisor không hỗ trợ địa chỉ ảo"
    ],
    correct: 1,
    explanation: "Thiết bị Pass-through có khả năng thực hiện DMA trực tiếp lên RAM vật lý. IOMMU/SMMU ánh xạ và giới hạn vùng DMA của thiết bị đó chỉ trong phạm vi RAM được cấp cho đúng Guest VM đó (đảm bảo FFI)."
  },
  {
    id: "qz-14",
    domain: "qnx",
    question: "Trong QNX Hypervisor, khi cần chia sẻ dữ liệu Video/Sensor tốc độ cao (Zero-Copy) giữa Linux Guest và QNX Host/Guest, cơ chế nào là tối ưu nhất?",
    options: [
      "Emulated UART (`vdev-pl011`)",
      "Shared Memory (`vdev-shmem`) kết hợp Virtual Interrupt Notifications",
      "Ghi ra file trên thẻ nhớ SD chung",
      "Trap-and-Emulate từng byte qua thanh ghi ảo"
    ],
    correct: 1,
    explanation: "`vdev-shmem` ánh xạ cùng một vùng RAM vật lý cho cả 2 VM (Zero-Copy Data Plane) và hỗ trợ Virtual Interrupt để đánh thức bên nhận tức thì khi có dữ liệu mới."
  },
  {
    id: "qz-15",
    domain: "systems",
    question: "Bạn cần thiết kế tài liệu kiến trúc (ASPICE SWE.2) mô tả các tiến trình Linux/QNX, Hypervisor VM và vị trí chạy trên SoC/MCU vật lý. Nên chọn cặp UML Diagram nào?",
    options: [
      "Use Case Diagram & Object Diagram",
      "Component Diagram & Deployment Diagram",
      "Activity Diagram & Timing Diagram",
      "Chỉ cần Class Diagram là đủ"
    ],
    correct: 1,
    explanation: "Component Diagram mô tả các khối phần mềm + giao diện Port/IPC; Deployment Diagram mô tả việc triển khai các khối đó lên phần cứng vật lý (SoC, MCU, Hypervisor VM, bus CAN/Ethernet)."
  },
  {
    id: "qz-16",
    domain: "systems",
    question: "Trong UML Class Diagram, class `EcuController` chứa member `std::unique_ptr<CanRingBuffer> buf_;`. Quan hệ chính xác giữa `EcuController` và `CanRingBuffer` là gì?",
    options: [
      "Dependency (mũi tên nét đứt)",
      "Aggregation (hình thoi trắng)",
      "Composition (hình thoi đen)",
      "Realization (mũi tên nét đứt tam giác rỗng)"
    ],
    correct: 2,
    explanation: "`std::unique_ptr` biểu diễn quyền sở hữu độc quyền (exclusive ownership): khi `EcuController` bị hủy, `CanRingBuffer` bị hủy ngay theo → đó là **Composition (hình thoi đen)**."
  }
];

// ============================================================================
// HIGH-DENSITY CHEAT SHEETS FOR RAPID PRE-INTERVIEW REFRESH
// ============================================================================
window.CHEAT_SHEETS = [
  {
    id: "cs-protocols",
    title: "So sánh Automotive Bus & Protocols",
    badge: "Automotive",
    headers: ["Protocol", "Tốc độ", "Payload", "Topology / Đặc điểm", "Ứng dụng chính"],
    rows: [
      ["LIN", "≤ 20 kbps", "8 bytes", "1-wire, Master-Slave, rẻ tiền", "Cửa kính, gương, cần gạt mưa, ghế"],
      ["Classic CAN", "≤ 1 Mbps", "8 bytes", "2-wire diff, Multi-master Arbitration", "Powertrain, Chassis, Body ECU"],
      ["CAN-FD", "500k / 5–8 Mbps", "64 bytes", "Dual bitrate (BRS), CRC 17/21-bit", "ECU hiện đại, Flashing nhanh hơn"],
      ["FlexRay", "10 Mbps (2ch)", "254 bytes", "Time-triggered (TDMA), Deterministic", "Steer/Brake-by-wire (đang thay bằng Eth)"],
      ["Auto Ethernet", "100M / 1G / 10Gbps", "1500B+", "Switched 1-pair (100BASE-T1), TSN", "ADAS Camera/Radar, SOME/IP, DoIP, Backbone"]
    ]
  },
  {
    id: "cs-ipc",
    title: "So sánh cơ chế IPC trên Embedded Linux",
    badge: "System",
    headers: ["Cơ chế IPC", "Latency", "Data Copy", "Điểm mạnh / Lưu ý"],
    rows: [
      ["Shared Memory + Futex", "~1–3 µs", "0 copy", "Nhanh nhất; dùng SPSC ring buffer cho ADAS/Camera/Audio"],
      ["Unix Domain Socket", "~15–30 µs", "2 copies", "Hỗ trợ epoll + truyền FD (SCM_RIGHTS); dùng cho vsomeip"],
      ["POSIX Message Queue", "~15–25 µs", "2 copies", "Hỗ trợ message priority, API gọn cho RT task"],
      ["Android Binder", "~40–80 µs", "1 copy (mmap)", "Chuẩn AAOS, bảo mật UID/PID, RPC đồng bộ"],
      ["D-Bus", "~150–400 µs", "4 copies (daemon)", "Chỉ dùng cho control plane tần suất thấp (Settings/Systemd)"]
    ]
  },
  {
    id: "cs-cpp-memorder",
    title: "C++11 Atomic Memory Ordering Quick Reference",
    badge: "Modern C++",
    headers: ["Memory Order", "Đảm bảo", "Chi phí (ARM64)", "Khi nào dùng"],
    rows: [
      ["relaxed", "Chỉ atomic, không barrier", "Rất thấp (LDR/STR)", "Bộ đếm thống kê, ref-count tăng (`shared_ptr`)"],
      ["acquire", "Cấm lệnh sau trôi lên trước", "Thấp (LDAR)", "Consumer đọc flag/index của lock-free queue"],
      ["release", "Cấm lệnh trước trôi xuống sau", "Thấp (STLR)", "Producer ghi dữ liệu xong rồi set flag/index"],
      ["acq_rel", "Cả acquire và release", "Trung bình", "Read-Modify-Write (`fetch_add`, `compare_exchange`)"],
      ["seq_cst", "Toàn cục 1 thứ tự duy nhất", "Cao nhất (DMB)", "Mặc định an toàn nhất khi chưa cần tối ưu cực đoan"]
    ]
  },
  {
    id: "cs-linux-tools",
    title: "Bộ công cụ Debug & Profiling thực chiến trên Board",
    badge: "Embedded Linux",
    headers: ["Vấn đề", "Công cụ / Lệnh", "Mục tiêu kiểm tra"],
    rows: [
      ["Crash / Segfault", "gdb-multiarch app core + bt full", "Tìm dòng code Null/UAF từ Core Dump + -dbg symbols"],
      ["Deadlock / Hang", "gdb -batch -ex 'thread apply all bt' -p PID", "Xem tất cả thread đang chờ futex/mutex nào"],
      ["CPU 100% Spike", "top -H -p PID → perf record -g -t TID", "Vẽ FlameGraph tìm hàm C++ nóng nhất"],
      ["Memory / FD Leak", "pmap -x PID / ls /proc/PID/fd / heaptrack", "Phân biệt leak Heap, Mmap hay quên close() FD"],
      ["Boot Time Chậm", "systemd-analyze blame & initcall_debug", "Cô lập driver probe lâu hoặc service block boot"],
      ["RT Jitter / Latency", "cyclictest -Sp99 -m & trace-cmd / ftrace", "Đo worst-case wakeup latency (µs) khi chịu tải"]
    ]
  },
  {
    id: "cs-qnx-hv",
    title: "QNX Hypervisor: So sánh 3 Loại Thiết bị & Inter-VM IPC",
    badge: "QNX & Hypervisor",
    headers: ["Cơ chế", "Driver phía Guest", "Cơ chế I/O", "Hiệu năng & Lưu ý Safety"],
    rows: [
      ["Emulated (`vdev-*`)", "Driver gốc (Unmodified)", "Trap-and-Emulate từng thanh ghi", "Chậm nhất (nhiều Guest Exit); chỉ dùng cho UART/RTC"],
      ["Para-virtualized (`VirtIO`)", "VirtIO Driver (Aware)", "Virtqueue Ring Buffer giảm Trap", "Rất tốt; chia sẻ 1 NIC/Storage/Audio cho nhiều VM"],
      ["Pass-through (`pass`)", "Driver phần cứng gốc", "Truy cập trực tiếp HPA→GPA", "Nhanh nhất (~bare-metal); độc quyền 1 VM, BẮT BUỘC có SMMU"],
      ["`vdev-shmem` + Virq", "UIO / IVSHMEM / mmap", "Zero-Copy Shared RAM + Virtual IRQ", "Tối ưu cho Data Plane (Camera/Lidar/ADAS) giữa Guest↔Host"],
      ["`VirtIO-Net` (`io-sock`)", "Standard TCP/IP Socket", "Ethernet ảo qua Host Network Stack", "Tối ưu cho Control Plane, SOME/IP, DoIP & truy cập mạng ngoài"]
    ]
  },
  {
    id: "cs-qnx-linux-map",
    title: "Ánh xạ nhanh: Embedded Linux ↔ QNX Neutrino RTOS",
    badge: "QNX & Hypervisor",
    headers: ["Khái niệm", "Embedded Linux", "QNX Neutrino RTOS"],
    rows: [
      ["Kiến trúc Kernel", "Monolithic Kernel (Drivers ở Ring 0)", "Microkernel `procnto` (Drivers là User-Space Resource Manager)"],
      ["Mô tả phần cứng lúc Boot", "Device Tree (`.dts` → `.dtb`)", "Startup tạo `syspage` (System Page) bàn giao cho `procnto`"],
      ["Đa hợp sự kiện (Multiplex)", "`epoll` + `timerfd`/`signalfd`/`eventfd`", "`MsgReceive()` duy nhất + **QNX Pulse (`SIGEV_PULSE`)**"],
      ["Phân quyền chi tiết", "Linux Capabilities (`CAP_SYS_NICE`...) + SELinux", "`procmgr_ability()` (`PROCMGR_AID_*`) + `secpol`"],
      ["Xem tiến trình / Thread", "`ps -eLf`, `top -H`, `dmesg`", "`pidin`, `pidin threads`, `slog2info`, `slay <proc>`"]
    ]
  },
  {
    id: "cs-uml-guide",
    title: "Ma trận chọn nhanh UML Diagram (Embedded / Automotive ASPICE)",
    badge: "UML & Design",
    headers: ["Bài toán cần trình bày", "Chọn UML Diagram", "Nhóm", "Ví dụ thực tế Embedded / Automotive"],
    rows: [
      ["Kiến trúc module, SWC, Daemon & Port/IPC", "**Component Diagram**", "Structural", "AUTOSAR SWC, QNX Resource Manager, vsomeip services (SWE.2)"],
      ["Ánh xạ SW lên phần cứng ECU / SoC / VM", "**Deployment Diagram**", "Structural", "Cockpit SoC chạy QNX Host + Linux Guest + Safety Island MCU"],
      ["Thiết kế chi tiết OOP C++, Interface, HAL", "**Class Diagram**", "Structural", "ICanDriver, SocketCanDriver, Composition (`unique_ptr`) (SWE.3)"],
      ["Luồng bắt tay, gọi hàm / IPC giữa nhiều khối", "**Sequence Diagram**", "Behavioral", "SOME/IP-SD Offer/Subscribe, UDS Flash `0x10→0x27→0x34`, QNX `open()`"],
      ["Vòng đời trạng thái của 1 thực thể theo Event", "**State Machine Diagram**", "Behavioral", "Power Mode (Sleep/Run), CAN Bus-Off Recovery, ADAS Standby→Active"],
      ["Quy trình thuật toán, phân luồng song song", "**Activity Diagram**", "Behavioral", "OTA Update A/B Partition có rollback, Cold Boot Fork/Join"],
      ["Ràng buộc deadline thời gian cứng (ms/µs)", "**Timing Diagram**", "Behavioral", "Rear-View Camera < 2s, Watchdog 50ms, Priority Inversion RTOS"],
      ["Chốt phạm vi tính năng với PM / Khách hàng", "**Use Case Diagram**", "Behavioral", "Driver/Tester/Cloud ↔ Hệ thống IVI/Diagnostics (SWE.1)"]
    ]
  }
];
