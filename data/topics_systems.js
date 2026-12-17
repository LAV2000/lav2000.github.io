// ============================================================================
// DATA MODULE 4: SYSTEM ARCHITECTURE, IPC, DEBUGGING & PROFILING
// ============================================================================
window.TOPICS_SYSTEMS = [
  {
    id: "sys-ipc-epoll",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Senior",
    readTime: "4 phút",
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
      "`select()` giới hạn tối đa `FD_SETSIZE = 1024` file descriptors và tốn O(N) copy bitmask mỗi lần gọi; `epoll` dùng Red-Black tree + Ready list trong kernel nên đạt O(1) khi nhận sự kiện.",
      "Truyền File Descriptor (như `DMA-BUF fd` hoặc `memfd`) giữa 2 process qua Unix Domain Socket bằng `sendmsg` với `SCM_RIGHTS` — đây là nền tảng của Wayland và Android Binder/Gralloc."
    ]
  },
  {
    id: "sys-debugging-profiling",
    domain: "systems",
    domainLabel: "System & Debug",
    level: "Expert",
    readTime: "4 phút",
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
