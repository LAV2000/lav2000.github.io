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
    sections: [
      {
        title: "Giải phẫu chi tiết 4 giai đoạn Boot trên SoC ARM64",
        body: "Khi bật khóa điện (Ignition ON), CPU bắt đầu chạy từ địa chỉ reset cứng trong chip cho tới khi màn hình HMI/Cluster hiển thị khung hình đầu tiên:",
        points: [
          "**1. Boot ROM & SPL / TF-A (EL3 Secure)**: Boot ROM (nằm cứng trong silicon) kiểm tra chân boot-mode (eMMC/UFS/NOR), nạp **SPL (Secondary Program Loader)** vào SRAM nội bộ (vì lúc này DDR RAM chưa khởi tạo). SPL + **TF-A (Trusted Firmware-A)** khởi tạo Clock, PMIC, DDR Controller và thiết lập môi trường bảo mật EL3.",
          "**2. U-Boot (Second Stage Bootloader)**: Đọc Kernel Image (`Image`), **Device Tree Blob (`.dtb`)** và tuỳ chọn `initramfs` từ eMMC/UFS vào DDR, xác thực chữ ký số (FIT Image Secure Boot), rồi truyền địa chỉ DTB + `bootargs` cho Kernel.",
          "**3. Linux Kernel**: Giải nén (nếu nén), bật MMU, phân tích `.dtb`, gọi lần lượt các hàm `initcall` để `probe()` driver (I2C, SPI, CAN, Display), rồi mount RootFS và chạy tiến trình đầu tiên **PID 1 (`/sbin/init` hoặc `systemd`)**.",
          "**4. Userspace (`systemd`)**: Mount các phân vùng còn lại (`/var`, `/data`), khởi chạy song song các daemon (`vsomeip`, `can-daemon`, `weston/HMI`) theo đồ thị phụ thuộc (`.service`)."
        ]
      },
      {
        title: "Chiến lược tối ưu Cold Boot xuống < 2 giây (Kỹ thuật thực chiến Automotive)",
        body: "Nguyên tắc vàng: **Đo trước khi tối ưu** (dùng `initcall_debug` cho Kernel và `systemd-analyze plot` cho Userspace).",
        points: [
          "**Tầng Bootloader**: Đặt `bootdelay=0`, bật DMA tốc độ cao cho eMMC/UFS; hoặc dùng **U-Boot Falcon Mode** (cho SPL nạp thẳng Kernel + DTB, bỏ qua hoàn toàn bước chạy U-Boot đầy đủ → tiết kiệm 300–500ms).",
          "**Tầng Kernel**: Thêm `quiet` vào `bootargs` (tắt in log qua UART 115200 baud — giảm ngay ~500ms!), tắt toàn bộ driver/filesystem không dùng trong `menuconfig`, chuyển driver không cần ngay (USB, Wi-Fi, Bluetooth) thành module `.ko` load sau khi HMI đã lên.",
          "**Tầng RootFS & Userspace**: Dùng filesystem chỉ đọc nén **LZ4 (SquashFS hoặc EROFS)** cho tốc độ giải nén cực nhanh + kết hợp **`dm-verity`** chống sửa đổi trái phép. Tinh gọn systemd unit, tránh script shell nặng lúc boot."
        ]
      }
    ],
    markdown: `
## 1. 🚀 Giải Phẫu 4 Giai Đoạn Khởi Động Embedded Linux (ARM64)

Trong ngành Automotive (Digital Cluster, Camera lùi), yêu cầu **Cold Boot Time** thường rất gắt (hiển thị khung hình đầu tiên **< 2.0 giây** kể từ khi bật Ignition ON). Để tối ưu được, bạn phải nắm rõ từng mili-giây ở cả 4 tầng:

\`\`\`mermaid
flowchart LR
    S1["1. Boot ROM + SPL/TF-A<br/>(SRAM, Clock, DDR, EL3)<br/>~50-150ms"] --> S2["2. U-Boot<br/>(Load Image + DTB)<br/>~150-400ms"]
    S2 --> S3["3. Linux Kernel<br/>(Parse DTB, Probe Drivers)<br/>~400-800ms"]
    S3 --> S4["4. systemd / init<br/>(Mount FS, Services)<br/>~300-600ms"]
    S4 --> S5["HMI / CAN Ready<br/>Target < 2.0s"]
\`\`\`

1. **Boot ROM & SPL / TF-A**: Code cứng trong chip nạp **SPL** vào SRAM nội bộ (vì DDR chưa khởi tạo). SPL + **TF-A (ARM Trusted Firmware)** khởi tạo Clock, PMIC, DDR Controller và xác thực chữ ký số tầng đầu tiên (Chain of Trust).
2. **U-Boot**: Nạp Kernel (\`Image\`), **Device Tree Blob (\`.dtb\`)** và \`initramfs\` từ eMMC/UFS vào DDR, xác thực FIT Image rồi nhảy vào Kernel.
3. **Linux Kernel**: Bật MMU, phân tích \`.dtb\`, gọi chuỗi \`initcall\` để \`probe()\` từng driver, mount RootFS và chạy **PID 1 (\`systemd\`)**.
4. **Userspace (\`systemd\`)**: Khởi động song song các service (\`can-daemon\`, \`vsomeip\`, \`weston/HMI\`) theo cây phụ thuộc.

---

## 2. ⚡ Bảng Chiến Lược Tối Ưu Boot Time Xuống < 2 Giây

| Tầng | Nút thắt cổ chai phổ biến | Kỹ thuật tối ưu thực chiến | Mức giảm điển hình |
| :--- | :--- | :--- | :--- |
| **U-Boot** | Đếm ngược \`bootdelay=3\`, đọc eMMC chậm | Đặt \`bootdelay=0\`, bật DMA, hoặc dùng **Falcon Mode** (SPL nạp thẳng Kernel bỏ qua U-Boot) | **300 – 3000 ms** |
| **Kernel** | In log qua UART 115200 baud, driver thừa | Thêm **\`quiet\`** vào \`bootargs\`, dùng \`initcall_debug\` tìm driver probe lâu, chuyển USB/WiFi thành \`.ko\` load sau | **500 – 1500 ms** |
| **RootFS** | Giải nén Gzip chậm, mount \`ext4\` phải \`fsck\` | Dùng **SquashFS / EROFS nén LZ4** (Read-Only) + \`dm-verity\` xác thực toàn vẹn | **200 – 600 ms** |
| **Userspace** | Script shell nối tiếp, service chờ nhau | Soi \`systemd-analyze critical-chain\`, tách service không gấp sang deferred startup | **300 – 1000 ms** |

> [!CAUTION]
> **Kẻ thù số 1 của Boot Time:** In 10KB log ra cổng serial UART ở tốc độ 115200 baud tiêu tốn gần **1 giây đồng hồ** vì CPU phải chờ thanh ghi UART TX! Luôn bật cờ \`quiet\` trong \`bootargs\` cho bản Release.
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
    sections: [
      {
        title: "Virtual Memory, MMU, Page Table & TLB hoạt động thế nào?",
        body: "Mọi địa chỉ bộ nhớ mà chương trình C++ nhìn thấy đều là **Virtual Address (VA)**. Phần cứng **MMU (Memory Management Unit)** dịch VA → Physical Address (PA) theo từng trang (thường **4KB**) dựa trên bảng trang (**Page Table** trong RAM).",
        points: [
          "**TLB (Translation Lookaside Buffer)**: Là bộ đệm cache siêu nhanh nằm ngay trong MMU lưu các cặp dịch `VA → PA` vừa dùng gần đây. Khi bị **TLB Miss**, CPU phải đi bộ qua 4 tầng Page Table trong RAM (Page Table Walk) rất chậm.",
          "**Demand Paging & Page Fault**: Khi bạn gọi `malloc(10MB)`, Linux chỉ cấp Virtual Address (rất nhanh). Chỉ khi code thực sự **ghi vào từng trang 4KB**, MMU bắn ngắt **Minor Page Fault** để Kernel cấp trang RAM vật lý thật. Trong ứng dụng Real-Time, Minor Page Fault gây spike latency hàng trăm µs → phải khóa cứng bằng **`mlockall(MCL_CURRENT | MCL_FUTURE)`**!"
        ]
      },
      {
        title: "So sánh `kmalloc`, `vmalloc`, CMA và cơ chế DMA / Zero-Copy",
        body: "Ở Kernel Space, việc chọn đúng bộ cấp phát bộ nhớ quyết định driver có chạy được DMA phần cứng hay không:",
        table: {
          headers: ["Cơ chế", "Vật lý liên tục?", "Ngữ cảnh dùng", "Ứng dụng thực tế"],
          rows: [
            ["`kmalloc(..., GFP_KERNEL)`", "Có (SLUB)", "Process context (có thể sleep)", "Buffer nhỏ–vừa (< vài MB), dùng được cho DMA"],
            ["`kmalloc(..., GFP_ATOMIC)`", "Có (SLUB)", "Interrupt / Spinlock (CẤM sleep)", "Cấp phát khẩn cấp trong IRQ handler"],
            ["`vmalloc()`", "Không (chỉ ảo liên tục)", "Process context", "Buffer lớn không cần DMA liên tục (tốn TLB)"],
            ["`CMA` / `DMA-BUF`", "Có (vùng lớn chục–trăm MB)", "Driver Camera / GPU / ISP", "Zero-Copy chia sẻ frame Video giữa Camera → GPU → App"]
          ]
        }
      },
      {
        title: "Bài toán Cache Coherency khi dùng DMA",
        body: "DMA Engine ghi dữ liệu trực tiếp từ ngoại vi (Camera/Ethernet/SPI) vào **Physical DRAM**, bỏ qua CPU Cache (L1/L2). Nếu CPU đọc vùng RAM đó mà vẫn lấy bản cũ trong D-Cache thì sẽ đọc **dữ liệu rác**! Khắc phục bằng 2 cách: dùng vùng nhớ non-cacheable (`dma_alloc_coherent()`) hoặc chủ động đồng bộ cache (`dma_sync_single_for_cpu()` / `dma_sync_single_for_device()`)."
      }
    ],
    markdown: `
## 1. 🧠 Virtual Memory, MMU, TLB & Demand Paging Hoạt Động Thế Nào?

Mọi địa chỉ bộ nhớ trong ứng dụng C++ đều là **Virtual Address (VA)**. Khi CPU truy cập bộ nhớ, phần cứng **MMU** dịch \`VA → Physical Address (PA)\` theo từng trang **4KB** thông qua **Page Table** và bộ đệm siêu tốc **TLB (Translation Lookaside Buffer)**.

\`\`\`mermaid
flowchart LR
    VA["User Virtual Addr (VA)"] --> MMU["MMU + TLB Cache"]
    MMU -->|TLB Hit| PA["Physical DRAM (4KB Page)"]
    MMU -->|TLB Miss| PTW["4-Level Page Table Walk"]
    PTW -->|Chưa có Page thật| PF["Minor Page Fault IRQ!<br/>(Spike Latency 50-300µs)"]
    PF --> PA
\`\`\`

> [!CAUTION]
> **Tại sao \`malloc()\` lại gây Jitter trên Real-Time Linux?**
> Linux sử dụng **Demand Paging (Overcommit)**: lệnh \`malloc(10MB)\` chỉ cấp địa chỉ ảo mà **chưa cấp RAM vật lý thật**. Lần đầu tiên code ghi vào từng trang 4KB, MMU bắn ngắt **Minor Page Fault** để Kernel tìm trang RAM trống và xóa trắng — gây trễ hàng trăm microsecond!
> **Cách khắc phục bắt buộc**: Gọi **\`mlockall(MCL_CURRENT | MCL_FUTURE)\`** và pre-fault Stack ngay khi khởi động tiến trình Real-Time!

---

## 2. 📊 So Sánh Bộ Cấp Phát Kernel (\`kmalloc\`, \`vmalloc\`, CMA) & Zero-Copy DMA

| Bộ cấp phát | Liên tục vật lý? | Ngữ cảnh dùng | Đặc điểm & Ứng dụng |
| :--- | :--- | :--- | :--- |
| **\`kmalloc(..., GFP_KERNEL)\`** | **Có** (SLUB) | Process context (có thể sleep) | Nhanh, dùng được cho DMA phần cứng (giới hạn vài MB) |
| **\`kmalloc(..., GFP_ATOMIC)\`** | **Có** (SLUB) | **Interrupt / Spinlock (CẤM sleep!)** | Lấy từ emergency pool để không bao giờ gây Kernel Panic trong IRQ |
| **\`vmalloc()\`** | Không (chỉ ảo liên tục) | Process context | Cấp được buffer rất lớn nhưng chậm hơn (tốn TLB, không dùng DMA thường) |
| **\`CMA\` + \`DMA-BUF\`** | **Có** (chục–trăm MB) | Camera / ISP / GPU / Video | Chia sẻ frame Video **Zero-Copy** giữa các driver & Userspace qua \`mmap\` |

### Bài toán Cache Coherency với DMA
DMA ghi dữ liệu trực tiếp từ cảm biến/Camera vào **DRAM**, bỏ qua L1/L2 Cache của CPU. Nếu CPU đọc lại vùng nhớ đó mà dính bản cũ trong D-Cache thì sẽ đọc **dữ liệu rác**! Phải dùng vùng nhớ coherent (\`dma_alloc_coherent()\`) hoặc đồng bộ cache tường minh (\`dma_sync_single_for_cpu()\` / \`dma_sync_single_for_device()\`).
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
    sections: [
      {
        title: "Các lớp lập lịch (Scheduling Classes) trong Linux Kernel",
        body: "Linux Scheduler quản lý task theo thứ tự ưu tiên chặt chẽ giữa các lớp sau (từ cao xuống thấp):",
        points: [
          "**`SCHED_DEADLINE` (EDF — Earliest Deadline First)**: Cấp ngân sách thời gian `(runtime, deadline, period)` đảm bảo toán học cho tác vụ tuần hoàn.",
          "**`SCHED_FIFO` & `SCHED_RR` (Real-Time, priority 1–99)**: Luôn **tiếm quyền (preempt)** mọi tiến trình thông thường. `SCHED_FIFO` chạy cho tới khi tự block/yield hoặc bị task RT ưu tiên cao hơn chiếm; `SCHED_RR` xoay vòng theo timeslice giữa các task cùng priority.",
          "**`SCHED_OTHER` (CFS / EEVDF — mặc định)**: Lập lịch công bằng theo trọng số `nice` (-20 đến +19), tối ưu throughput chung, không có đảm bảo latency cứng."
        ]
      },
      {
        title: "`PREEMPT_RT` biến đổi Linux Kernel như thế nào?",
        body: "Ở Linux tiêu chuẩn, các đoạn critical section dùng `spinlock` và Hard IRQ không thể bị preempt, gây worst-case latency 5–50ms. **PREEMPT_RT** (đã vào mainline từ Linux 6.12) xử lý tận gốc bằng 3 cơ chế:",
        points: [
          "**Threaded Interrupts**: Biến gần như toàn bộ Hard IRQ thành kernel thread có thể lập lịch và bị preempt bởi RT App ưu tiên cao hơn.",
          "**Sleeping `rt_mutex`**: Chuyển `spinlock_t` thành mutex có thể ngủ và tích hợp **Priority Inheritance (PI)** — khi task H (prio 90) phải chờ mutex do task L (prio 10) giữ, kernel tự nâng prio của L lên 90 để task M (prio 50) không chen ngang gây **Priority Inversion**.",
          "**CPU Isolation**: Kết hợp tham số boot `isolcpus=2,3 nohz_full=2,3 rcu_nocbs=2,3` để tách hẳn core 2,3 chỉ chạy RT loop (tắt timer tick 1kHz trên core đó) và đo kiểm bằng `cyclictest`."
        ]
      }
    ],
    markdown: `
## 1. ⏱️ Các Lớp Lập Lịch Trong Linux Kernel (Scheduling Classes)

Bộ lập lịch Linux chọn thread chạy theo thứ tự ưu tiên từ cao xuống thấp:
1. **\`SCHED_DEADLINE\` (EDF)**: Đảm bảo toán học theo bộ 3 tham số \`(runtime, deadline, period)\`.
2. **\`SCHED_FIFO\` & \`SCHED_RR\` (Real-Time, Priority 1–99)**: Luôn **tiếm quyền (preempt)** mọi tiến trình thông thường. \`SCHED_FIFO\` chạy liên tục cho tới khi tự block hoặc bị task RT ưu tiên cao hơn chiếm; \`SCHED_RR\` chia timeslice xoay vòng giữa các task cùng priority.
3. **\`SCHED_OTHER\` (CFS / EEVDF)**: Lập lịch công bằng theo độ ưu tiên \`nice\` (\`-20 .. +19\`), tối ưu thông lượng tổng thể.

---

## 2. 🔧 \`PREEMPT_RT\` Biến Linux Thành Real-Time Như Thế Nào?

Linux tiêu chuẩn là **Soft Real-Time** (worst-case latency có thể vọt lên 10–50ms do spinlock không preempt được và Hard IRQ chạy dài). Patch **\`PREEMPT_RT\`** (chính thức hợp nhất vào **mainline Linux 6.12**) giải quyết tận gốc qua 3 trụ cột:
- **Threaded IRQs**: Chuyển đại đa số Hard IRQ thành kernel thread có priority riêng → RT App ưu tiên cao hơn có thể preempt cả driver không quan trọng!
- **Sleeping \`rt_mutex\` + Priority Inheritance**: Biến \`spinlock_t\` thành mutex có thể ngủ và tự động nâng priority của task đang giữ lock (chống **Priority Inversion**).
- **CPU Isolation**: Dùng bootargs \`isolcpus=2,3 nohz_full=2,3 rcu_nocbs=2,3\` tách riêng core CPU chỉ chạy vòng lặp RT (tắt cả timer tick 1kHz trên core đó) và kiểm chứng độ trễ bằng **\`cyclictest -Sp99 -m\`**.

> [!WARNING]
> **Quy tắc sống còn trong vòng lặp RT (\`SCHED_FIFO\`):** Tuyệt đối KHÔNG gọi \`malloc()\`, \`printf()\`, ghi file, hoặc lấy mutex chia sẻ với thread priority thấp (trừ khi bật \`PTHREAD_PRIO_INHERIT\`). Hãy đẩy log qua Lock-Free Ring Buffer sang 1 thread logger ưu tiên thấp!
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
    sections: [
      {
        title: "Kiến trúc Yocto Project / BitBake: Layers, Recipes & sstate-cache",
        body: "Yocto (dựa trên OpenEmbedded) không phải 1 bản Linux có sẵn mà là **hệ thống xây dựng distro Linux hoàn toàn tùy biến** cho từng bo mạch Embedded/Automotive:",
        points: [
          "**Layers (`meta-*`)**: Tách biệt trách nhiệm rõ ràng — `meta-poky` (lõi), `meta-bsp` (SoC vendor: NXP/Renesas/TI/Qualcomm), `meta-automotive`/`meta-custom` (ứng dụng của bạn). Không bao giờ sửa trực tiếp layer gốc; hãy dùng file **`.bbappend`** ở layer của bạn để patch/override.",
          "**Recipes (`.bb`) & Tasks**: Định nghĩa cách tải source (`SRC_URI`), vá lỗi, cấu hình, cross-compile và đóng gói qua chuỗi task: `do_fetch → do_unpack → do_patch → do_configure → do_compile → do_install → do_package`.",
          "**`DEPENDS` vs `RDEPENDS:${PN}`**: `DEPENDS` là phụ thuộc lúc **biên dịch** (headers, static libs đưa vào sysroot); `RDEPENDS` là phụ thuộc lúc **chạy trên board** (shared libs, daemon cài vào RootFS).",
          "**`sstate-cache` (Shared State Cache)**: Tính hash toàn bộ input của từng task; nếu CI server đã build sẵn hash đó, máy dev chỉ tải artifact về thay vì biên dịch lại 4 tiếng từ đầu."
        ]
      },
      {
        title: "Device Tree (`.dts` / `.dtb`) & Cơ chế Platform Driver",
        body: "Device Tree tách mô tả phần cứng board (địa chỉ thanh ghi MMIO, chân IRQ, bus I2C/SPI/CAN, GPIO pinmux) ra khỏi mã nguồn C của Kernel:",
        points: [
          "**Cơ chế Matching**: Kernel đọc thuộc tính `compatible = \"vendor,chip\"` trong file `.dtb` và dò tìm driver có `of_match_table` trùng khớp → tự động gọi hàm **`probe()`** của driver đó.",
          "**Deferred Probing (`-EPROBE_DEFER`)**: Nếu driver cảm biến cần nguồn điện (regulator) hoặc clock từ driver khác chưa khởi tạo xong, `probe()` trả về `-EPROBE_DEFER` để kernel thử lại sau.",
          "**Top Half vs Bottom Half trong Driver**: Top Half (Hard IRQ) chạy ở **atomic context (CẤM sleep)** → chỉ ACK phần cứng thật nhanh rồi đẩy việc nặng xuống Bottom Half (`request_threaded_irq` hoặc `Workqueue` — chạy trong kernel thread nên được phép dùng `mutex`, `msleep`, gọi I2C/SPI)."
        ]
      }
    ],
    markdown: `
## 1. 🏗️ Kiến Trúc Yocto Project & BitBake (Build Distro Cho Automotive)

**Yocto** không phải một bản phân phối Linux mà là bộ khung tạo ra bản Linux tối giản, tái lập 100% (reproducible) cho từng phần cứng Embedded:
- **Layers (\`meta-*\`)**: Tách biệt sạch sẽ giữa lõi (\`meta-poky\`), phần cứng SoC (\`meta-bsp\`) và ứng dụng của bạn (\`meta-automotive\`). **Quy tắc vàng**: không bao giờ sửa thẳng code trong layer gốc — hãy tạo file **\`.bbappend\`** ở layer ưu tiên cao hơn để vá lỗi/ghi đè.
- **\`DEPENDS\` vs \`RDEPENDS:\${PN}\`**: \`DEPENDS\` là thư viện/tool cần lúc **biên dịch** (headers, cmake đưa vào sysroot); \`RDEPENDS\` là gói cần có lúc **chạy thực tế trên board** (shared libs, daemon cài vào RootFS).
- **\`sstate-cache\`**: Tính hash mọi biến & input của từng task (\`do_compile\`, \`do_package\`...). Nếu CI server đã build sẵn hash đó, máy dev tải về dùng ngay thay vì biên dịch lại nhiều giờ.

---

## 2. 🌳 Device Tree (\`.dts\`/\`.dtb\`) & Kiến Trúc Linux Device Driver

Device Tree tách toàn bộ thông số phần cứng (địa chỉ MMIO, chân ngắt IRQ, bus I2C/SPI/CAN, GPIO) ra khỏi mã C của Kernel:
1. **Matching**: Kernel đọc thuộc tính \`compatible = "microchip,mcp2515"\` trong file \`.dtb\` và khớp với mảng \`of_match_table\` của Driver → tự động gọi hàm **\`probe()\`**.
2. **Deferred Probing (\`-EPROBE_DEFER\`)**: Nếu driver cần clock/regulator từ driver khác chưa khởi tạo xong, \`probe()\` trả về \`-EPROBE_DEFER\` để kernel xếp hàng gọi lại sau.
3. **Managed Resources (\`devm_*\`)**: Luôn dùng \`devm_kzalloc\`, \`devm_request_threaded_irq\` trong \`probe()\` để kernel tự dọn dẹp khi \`remove()\` hoặc \`probe()\` thất bại.

### Ngắt Phần Cứng: Top Half vs Bottom Half
| Thành phần | Ngữ cảnh chạy | Được phép Sleep / Mutex? | Nhiệm vụ chính |
| :--- | :--- | :--- | :--- |
| **Top Half (Hard IRQ)** | **Atomic Context** | **TUYỆT ĐỐI CẤM!** | Chạy cực nhanh (µs): đọc thanh ghi trạng thái, ACK ngắt phần cứng |
| **Softirq / Tasklet** | Atomic Context | **CẤM** | Xử lý nhanh cho Network Stack / Block I/O |
| **Threaded IRQ / Workqueue** | **Kernel Thread Context** | **ĐƯỢC PHÉP** | Xử lý nặng, gọi I2C/SPI, dùng \`mutex_lock\`, copy dữ liệu (chuẩn cho PREEMPT_RT) |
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
