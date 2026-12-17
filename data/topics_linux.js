// ============================================================================
// DATA MODULE 2: EMBEDDED LINUX, KERNEL, YOCTO & REAL-TIME
// ============================================================================
window.TOPICS_LINUX = [
  {
    id: "linux-boot-sequence",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    readTime: "4 phút",
    title: "Embedded Linux Boot Sequence & Fast Boot Optimization",
    subtitle: "ROM Code → SPL/TFA → U-Boot → Linux Kernel + DTB → systemd → Automotive App (< 2s)",
    tldr: "Trong Automotive (Cluster/Rear-View Camera), yêu cầu cold boot cực gắt (thường < 2 giây tới màn hình đầu tiên). Tối ưu ở cả 4 tầng: ROM/SPL (DMA/XIP), U-Boot (Falcon mode / tắt delay), Kernel (initcall_debug, tắt module thừa, LZ4/uncompressed), Userspace (systemd-analyze, parallel start, initramfs tối giản).",
    diagram: `
      <svg viewBox="0 0 640 195" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="195" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">EMBEDDED LINUX BOOT PIPELINE (ARM64 AUTOMOTIVE SoC)</text>

        <!-- Stage 1 -->
        <rect x="20" y="42" width="104" height="86" rx="12" fill="#18181B"/>
        <text x="32" y="60" font-size="9" font-weight="800" fill="#A1A1AA">STAGE 1</text>
        <text x="32" y="76" font-size="10.5" font-weight="800" fill="#FFFFFF">ROM + SPL</text>
        <text x="32" y="92" font-size="8" fill="#D4D4D8">Init SRAM, Clock,</text>
        <text x="32" y="104" font-size="8" fill="#D4D4D8">DDR, TF-A (EL3)</text>
        <text x="32" y="120" font-size="8" font-weight="700" fill="#34D399">~50–150 ms</text>

        <path d="M 124 85 L 142 85" stroke="#18181B" stroke-width="2" marker-end="url(#arrow-dark)"/>

        <!-- Stage 2 -->
        <rect x="146" y="42" width="108" height="86" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="158" y="60" font-size="9" font-weight="800" fill="#71717A">STAGE 2</text>
        <text x="158" y="76" font-size="10.5" font-weight="800" fill="#18181B">U-Boot</text>
        <text x="158" y="92" font-size="8" fill="#52525B">Load Kernel Image</text>
        <text x="158" y="104" font-size="8" fill="#52525B">&amp; Device Tree (.dtb)</text>
        <text x="158" y="120" font-size="8" font-weight="700" fill="#059669">~150–400 ms</text>

        <path d="M 254 85 L 272 85" stroke="#18181B" stroke-width="2" marker-end="url(#arrow-dark)"/>

        <!-- Stage 3 -->
        <rect x="276" y="42" width="112" height="86" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="288" y="60" font-size="9" font-weight="800" fill="#71717A">STAGE 3</text>
        <text x="288" y="76" font-size="10.5" font-weight="800" fill="#18181B">Linux Kernel</text>
        <text x="288" y="92" font-size="8" fill="#52525B">Parse DTB, probe</text>
        <text x="288" y="104" font-size="8" fill="#52525B">drivers, mount root</text>
        <text x="288" y="120" font-size="8" font-weight="700" fill="#059669">~400–800 ms</text>

        <path d="M 388 85 L 406 85" stroke="#18181B" stroke-width="2" marker-end="url(#arrow-dark)"/>

        <!-- Stage 4 -->
        <rect x="410" y="42" width="102" height="86" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="422" y="60" font-size="9" font-weight="800" fill="#71717A">STAGE 4</text>
        <text x="422" y="76" font-size="10.5" font-weight="800" fill="#18181B">systemd / init</text>
        <text x="422" y="92" font-size="8" fill="#52525B">PID 1, mount fs,</text>
        <text x="422" y="104" font-size="8" fill="#52525B">start services</text>
        <text x="422" y="120" font-size="8" font-weight="700" fill="#059669">~300–600 ms</text>

        <path d="M 512 85 L 530 85" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>

        <!-- Stage 5 -->
        <rect x="534" y="42" width="88" height="86" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="545" y="60" font-size="9" font-weight="800" fill="#065F46">TARGET</text>
        <text x="545" y="76" font-size="10.5" font-weight="800" fill="#065F46">HMI / ECU</text>
        <text x="545" y="92" font-size="8" fill="#047857">CAN ready</text>
        <text x="545" y="104" font-size="8" fill="#047857">First Frame</text>
        <text x="545" y="120" font-size="8" font-weight="800" fill="#065F46">&lt; 2.0 sec</text>

        <!-- Secure Boot Chain -->
        <rect x="20" y="142" width="602" height="38" rx="10" fill="#18181B"/>
        <text x="34" y="159" font-size="9.5" font-weight="700" fill="#34D399">🔒 Chain of Trust (Secure Boot Automotive):</text>
        <text x="34" y="172" font-size="8.5" fill="#E4E4E7">OTP/HSM Root Key → verify SPL/TF-A → verify FIT Image (Kernel+DTB) → dm-verity verify read-only RootFS (SquashFS/EROFS)</text>
      </svg>
    `,
    code: `# 1. Đo chính xác boot time của từng systemd service
systemd-analyze time
systemd-analyze blame
systemd-analyze critical-chain
systemd-analyze plot > boot.svg

# 2. Đo thời gian probe của từng driver trong Kernel
# Thêm vào kernel bootargs: initcall_debug printk.time=1 quiet
dmesg | grep "initcall" | sort -k 6 -n | tail -n 20

# 3. Các mẹo giảm boot time thực chiến:
# - U-Boot: bootdelay=0, Falcon Mode (SPL load thẳng Kernel)
# - Kernel: quiet (tắt in log qua UART chậm!), bỏ driver thừa, chuyển driver không gấp thành .ko load sau
# - RootFS: dùng SquashFS/EROFS + LZ4 thay vì ext4/gzip`,
    pitfalls: [
      "UART console logging (`console=ttyS0,115200`) là kẻ thù số 1 của boot time: in 10KB log ở 115200 baud tốn gần 1 giây! Chỉ cần thêm `quiet` vào `bootargs` có thể giảm ngay 400–800ms.",
      "Đừng quên `Deferred Probing` (`-EPROBE_DEFER`) trong Device Tree: nếu driver A phụ thuộc regulator/clock của driver B chưa probe xong, kernel sẽ hoãn lại gây trễ.",
      "Trong Automotive, `dm-verity` giúp đảm bảo toàn vẹn RootFS (chống sửa file trái phép) và thường kết hợp A/B Partition (RAUC / SWUpdate) để OTA Update an toàn có rollback."
    ]
  },
  {
    id: "linux-memory-mmap-dma",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Expert",
    readTime: "5 phút",
    title: "Virtual Memory, User/Kernel Space, mmap & Zero-Copy DMA",
    subtitle: "MMU, Page Tables, TLB, Page Fault, kmalloc vs vmalloc, CMA & DMA Coherency",
    tldr: "User space không bao giờ chạm trực tiếp địa chỉ vật lý — mọi truy cập đi qua MMU + TLB. `kmalloc` cấp bộ nhớ vật lý liên tục (cần cho DMA), còn `vmalloc` chỉ liên tục về mặt ảo. Zero-copy giữa Camera/ISP/GPU/App dùng `DMA-BUF` + `mmap`.",
    diagram: `
      <svg viewBox="0 0 640 210" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="210" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">VIRTUAL ADDRESS → MMU / TLB → PHYSICAL RAM &amp; DMA</text>

        <!-- User Space -->
        <rect x="22" y="40" width="160" height="115" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="34" y="58" font-size="9.5" font-weight="800" fill="#18181B">User Space (EL0)</text>
        <rect x="32" y="66" width="140" height="22" rx="5" fill="#F4F4F5"/>
        <text x="40" y="81" font-size="8.5" fill="#3F3F46">Stack / Heap (malloc)</text>
        <rect x="32" y="92" width="140" height="22" rx="5" fill="#ECFDF5" stroke="#10B981"/>
        <text x="40" y="107" font-size="8.5" font-weight="700" fill="#065F46">mmap() / DMA-BUF fd</text>
        <rect x="32" y="118" width="140" height="26" rx="5" fill="#18181B"/>
        <text x="40" y="135" font-size="8.5" fill="#FFFFFF">Virtual Addr (VA)</text>

        <path d="M 182 103 L 222 103" stroke="#18181B" stroke-width="2" marker-end="url(#arrow-dark)"/>

        <!-- MMU + TLB -->
        <rect x="228" y="50" width="136" height="98" rx="12" fill="#18181B"/>
        <text x="296" y="72" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">MMU + TLB</text>
        <text x="296" y="90" text-anchor="middle" font-size="8.5" fill="#34D399">Page Table Walk</text>
        <text x="296" y="106" text-anchor="middle" font-size="8" fill="#A1A1AA">4KB Pages / HugePages</text>
        <text x="296" y="122" text-anchor="middle" font-size="8" fill="#FBBF24">Miss → Page Fault IRQ</text>
        <text x="296" y="136" text-anchor="middle" font-size="8" fill="#A1A1AA">Check R/W/X perms</text>

        <path d="M 364 103 L 404 103" stroke="#18181B" stroke-width="2" marker-end="url(#arrow-dark)"/>

        <!-- Physical RAM -->
        <rect x="410" y="40" width="208" height="115" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="422" y="58" font-size="9.5" font-weight="800" fill="#18181B">Physical DRAM &amp; Peripherals</text>
        <rect x="420" y="66" width="188" height="24" rx="5" fill="#ECFDF5" stroke="#10B981"/>
        <text x="428" y="82" font-size="8.5" font-weight="700" fill="#065F46">CMA / Contiguous (kmalloc / DMA)</text>
        <rect x="420" y="95" width="188" height="24" rx="5" fill="#EFF6FF" stroke="#93C5FD"/>
        <text x="428" y="111" font-size="8.5" font-weight="700" fill="#1E40AF">Scattered Pages (vmalloc / User)</text>
        <rect x="420" y="124" width="188" height="22" rx="5" fill="#FEF3C7"/>
        <text x="428" y="139" font-size="8.5" font-weight="700" fill="#92400E">MMIO Registers (ioremap / devmem)</text>

        <!-- Bottom note -->
        <rect x="22" y="166" width="596" height="32" rx="8" fill="#FEF2F2" stroke="#FECACA"/>
        <text x="34" y="186" font-size="9" font-weight="700" fill="#991B1B">⚠️ Real-Time Linux: Gọi mlockall(MCL_CURRENT | MCL_FUTURE) + pre-fault stack để CẤM Page Fault trong vòng lặp RT!</text>
      </svg>
    `,
    code: `// Khóa toàn bộ bộ nhớ tiến trình Real-Time vào RAM (chống Page Fault / Swap)
#include <sys/mman.h>
void lock_realtime_memory() {
    if (mlockall(MCL_CURRENT | MCL_FUTURE) != 0) {
        perror("mlockall failed");
    }
    // Pre-fault stack 64KB ngay khi khởi động
    volatile uint8_t dummy[64 * 1024];
    for (size_t i = 0; i < sizeof(dummy); i += 4096) dummy[i] = 0;
}

// Kernel space:
// - kmalloc(size, GFP_KERNEL): vật lý liên tục, dùng cho DMA, có thể sleep
// - kmalloc(size, GFP_ATOMIC): dùng trong Interrupt/Spinlock context (KHÔNG sleep!)
// - vmalloc(size): vật lý rời rạc, cấp được buffer lớn nhưng chậm hơn (TLB pressure)`,
    pitfalls: [
      "`malloc()` trong Linux dùng **Demand Paging (Overcommit)**: `malloc` chỉ cấp Virtual Address; physical page chỉ thực sự được cấp khi bạn ghi vào (Minor Page Fault). Trong app RT, Page Fault gây jitter hàng trăm microsecond!",
      "Cache Coherency với DMA: nếu CPU đọc dữ liệu DMA ghi vào RAM mà chưa **invalidate D-Cache**, CPU sẽ đọc dữ liệu rác cũ. Phải dùng `dma_alloc_coherent()` hoặc `dma_sync_single_for_cpu/device()`.",
      "OOM Killer trên Embedded: khi RAM cạn, Linux tự giết tiến trình có `oom_score` cao nhất. Với service Automotive quan trọng (CAN daemon, Safety monitor), cần đặt `OOMScoreAdjust=-1000` trong systemd unit."
    ]
  },
  {
    id: "linux-realtime-scheduler",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Expert",
    readTime: "4 phút",
    title: "Linux Scheduler, PREEMPT_RT, Priority Inversion & CPU Isolation",
    subtitle: "CFS vs SCHED_FIFO/RR/DEADLINE, threaded IRQ, futex & cyclictest",
    tldr: "Linux mặc định là Soft Real-Time. Khi bật patch `PREEMPT_RT` (đã merge vào mainline Linux 6.12!), spinlock biến thành sleeping rt_mutex có Priority Inheritance và IRQ chạy như kernel thread → giảm worst-case latency xuống dưới ~30–100 µs.",
    diagram: `
      <svg viewBox="0 0 640 190" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="190" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">PRIORITY INVERSION &amp; PRIORITY INHERITANCE (PI MUTEX)</text>

        <!-- Timeline axis -->
        <line x1="80" y1="150" x2="610" y2="150" stroke="#A1A1AA" stroke-width="1.5"/>
        <text x="24" y="65" font-size="9.5" font-weight="800" fill="#DC2626">Task H (RT 90)</text>
        <text x="24" y="102" font-size="9.5" font-weight="800" fill="#D97706">Task M (RT 50)</text>
        <text x="24" y="138" font-size="9.5" font-weight="800" fill="#52525B">Task L (RT 10)</text>

        <!-- Task L locks mutex -->
        <rect x="90" y="124" width="70" height="20" rx="5" fill="#71717A"/>
        <text x="96" y="137" font-size="8" font-weight="700" fill="#FFFFFF">Lock(M)</text>

        <!-- Task H tries lock -> blocks -->
        <rect x="160" y="52" width="45" height="20" rx="5" fill="#DC2626"/>
        <text x="165" y="65" font-size="8" font-weight="700" fill="#FFFFFF">Wait(M)</text>

        <!-- PI Boost! -->
        <rect x="205" y="124" width="120" height="20" rx="5" fill="#059669"/>
        <text x="212" y="137" font-size="8" font-weight="700" fill="#FFFFFF">L boosted → Prio 90!</text>

        <!-- Task M blocked from preempting L -->
        <rect x="235" y="88" width="90" height="20" rx="5" fill="#FEF3C7" stroke="#F59E0B" stroke-dasharray="3 2"/>
        <text x="243" y="101" font-size="8" font-weight="700" fill="#92400E">M cannot preempt</text>

        <!-- L unlocks -> H runs immediately -->
        <rect x="325" y="52" width="140" height="20" rx="5" fill="#18181B"/>
        <text x="335" y="65" font-size="8.5" font-weight="700" fill="#34D399">Task H runs immediately!</text>

        <!-- Then M runs -->
        <rect x="465" y="88" width="110" height="20" rx="5" fill="#F59E0B"/>
        <text x="480" y="101" font-size="8.5" font-weight="700" fill="#FFFFFF">Task M runs</text>

        <text x="22" y="176" font-size="9" font-weight="700" fill="#3F3F46">⚡ Tuning Linux RT: isolcpus=2,3 nohz_full=2,3 rcu_nocbs=2,3 + pthread_setaffinity_np() + cyclictest -Sp99 -m</text>
      </svg>
    `,
    code: `// Tạo Priority Inheritance Mutex trong POSIX/Linux (chống Priority Inversion)
pthread_mutexattr_t attr;
pthread_mutexattr_init(&attr);
pthread_mutexattr_setprotocol(&attr, PTHREAD_PRIO_INHERIT);
pthread_mutex_init(&rt_mutex, &attr);

// Gán Scheduler SCHED_FIFO + Pin CPU Core 3 cho CAN/Control Thread
struct sched_param sp{ .sched_priority = 80 };
pthread_setschedparam(pthread_self(), SCHED_FIFO, &sp);

cpu_set_t cpuset;
CPU_ZERO(&cpuset);
CPU_SET(3, &cpuset);
pthread_setaffinity_np(pthread_self(), sizeof(cpuset), &cpuset);`,
    pitfalls: [
      "`SCHED_FIFO` ở priority 99 mà bị infinite loop (while(1) không sleep/yield) sẽ **treo cứng CPU core đó** (thậm chí không SSH vào được!). Linux có cơ chế bảo vệ `kernel.sched_rt_runtime_us = 950000` (chừa 5% CPU cho non-RT).",
      "Đừng gọi `printf`, `malloc`, hoặc ghi file log trực tiếp trong RT thread — chúng có thể lock global mutex hoặc trigger syscall I/O chậm → đẩy log qua lock-free ring buffer sang 1 low-priority logger thread.",
      "Đo độ trễ RT thực tế luôn dùng `cyclictest` (rt-tests) kết hợp chạy tải nặng (`stress-ng` / `hackbench`) mới thấy worst-case max latency."
    ]
  },
  {
    id: "linux-yocto-drivers",
    domain: "linux",
    domainLabel: "Embedded Linux",
    level: "Senior",
    readTime: "4 phút",
    title: "Yocto Project / BitBake & Linux Device Driver (Device Tree)",
    subtitle: "Layers, Recipes (.bb/.bbappend), sstate-cache, Character Driver & Platform Driver",
    tldr: "Yocto KHÔNG phải bản phân phối Linux mà là bộ công cụ build distro Linux tùy chỉnh cho Embedded. Mọi phần cứng (SoC, I2C, SPI, CAN, GPIO) được mô tả tách biệt trong Device Tree (`.dts` → `.dtb`) giúp cùng 1 Kernel image chạy được trên nhiều board khác nhau.",
    diagram: `
      <svg viewBox="0 0 640 185" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="185" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">YOCTO / BITBAKE BUILD PIPELINE</text>

        <rect x="20" y="42" width="135" height="92" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="32" y="60" font-size="9.5" font-weight="800" fill="#18181B">Metadata Layers</text>
        <text x="32" y="77" font-size="8.5" fill="#52525B">• meta-poky / oe</text>
        <text x="32" y="92" font-size="8.5" fill="#52525B">• meta-bsp (SoC)</text>
        <text x="32" y="107" font-size="8.5" fill="#52525B">• meta-automotive</text>
        <text x="32" y="122" font-size="8.5" fill="#059669" font-weight="700">.bb / .bbappend / .conf</text>

        <path d="M 155 88 L 178 88" stroke="#18181B" stroke-width="2" marker-end="url(#arrow-dark)"/>

        <rect x="182" y="42" width="262" height="92" rx="12" fill="#18181B"/>
        <text x="196" y="60" font-size="9.5" font-weight="800" fill="#FFFFFF">BitBake Task Engine (+ sstate-cache)</text>
        <text x="196" y="79" font-size="8.5" font-family="monospace" fill="#34D399">do_fetch → do_unpack → do_patch</text>
        <text x="196" y="96" font-size="8.5" font-family="monospace" fill="#60A5FA">→ do_configure → do_compile</text>
        <text x="196" y="113" font-size="8.5" font-family="monospace" fill="#FBBF24">→ do_install → do_package</text>
        <text x="196" y="127" font-size="8" fill="#A1A1AA">Cross-compile toolchain + Sysroot isolation</text>

        <path d="M 444 88 L 467 88" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>

        <rect x="471" y="42" width="149" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="483" y="60" font-size="9.5" font-weight="800" fill="#065F46">Output Artifacts</text>
        <text x="483" y="78" font-size="8.5" fill="#047857">• Bootloader + Image</text>
        <text x="483" y="93" font-size="8.5" fill="#047857">• Device Tree (.dtb)</text>
        <text x="483" y="108" font-size="8.5" fill="#047857">• RootFS (.wic/.ext4)</text>
        <text x="483" y="123" font-size="8.5" fill="#047857">• Cross SDK (.sh)</text>

        <rect x="20" y="146" width="600" height="26" rx="8" fill="#F4F4F5"/>
        <text x="32" y="163" font-size="9" font-weight="700" fill="#3F3F46">💡 Device Tree Matching: compatible = "bosch,bma250" trong .dts khớp với of_match_table trong Driver → Kernel tự gọi probe()!</text>
      </svg>
    `,
    code: `# Các lệnh BitBake / devtool thực chiến hằng ngày
bitbake core-image-minimal                  # Build full image
bitbake -c devshell virtual/kernel          # Mở shell sửa/build nhanh kernel
bitbake -c menuconfig virtual/kernel        # Cấu hình Kconfig
bitbake -e my-app | grep ^SRC_URI=          # Debug biến bị override bởi layer nào
devtool modify my-cpp-service               # Sửa source cục bộ, build & deploy thẳng lên board
devtool deploy-target my-cpp-service root@192.168.1.10

# Device Tree snippet cho CAN controller (MCP2515 trên SPI)
&spi0 {
    can0: mcp2515@0 {
        compatible = "microchip,mcp2515";
        reg = <0>;
        interrupt-parent = <&gpio1>;
        interrupts = <12 IRQ_TYPE_EDGE_FALLING>;
        spi-max-frequency = <10000000>;
    };
};`,
    pitfalls: [
      "`DEPENDS` vs `RDEPENDS` trong Yocto recipe: `DEPENDS` là build-time dependency (header, static lib để compile), còn `RDEPENDS:${PN}` là runtime dependency (shared lib, daemon cần có trong RootFS trên board).",
      "Trong Kernel Driver, Interrupt Handler (Top Half) chạy ở **atomic context** → tuyệt đối KHÔNG được gọi hàm có thể sleep (`msleep`, `mutex_lock`, `kmalloc(..., GFP_KERNEL)`, `copy_to_user`). Hãy đẩy việc nặng xuống Bottom Half (`Threaded IRQ`, `Workqueue`, hoặc `Tasklet/Softirq`).",
      "Luôn ưu tiên `devm_*` (Managed Resource APIs như `devm_kzalloc`, `devm_request_threaded_irq`) trong `probe()` để kernel tự động dọn dẹp khi `remove()` hoặc khi `probe()` fail, tránh memory leak trong kernel!"
    ]
  }
];
