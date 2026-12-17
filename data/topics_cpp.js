// ============================================================================
// DATA MODULE 1: MODERN C++ (11/14/17/20) & SYSTEMS PROGRAMMING
// ============================================================================
window.TOPICS_CPP = [
  {
    id: "cpp-memory-vtable",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    readTime: "4 phút",
    title: "Object Memory Layout, Padding, Alignment & Vtable/Vptr",
    subtitle: "Hiểu tận gốc cách CPU đọc struct, ảo hóa đa hình và chi phí bộ nhớ trên Embedded",
    tldr: "Mỗi class có virtual function sẽ có 1 con trỏ ẩn vptr (8 bytes trên 64-bit) trỏ tới bảng vtable (nằm trong .rodata) chứa địa chỉ các hàm virtual. Struct alignment luôn theo bội số của member lớn nhất để tránh unaligned access.",
    diagram: `
      <svg viewBox="0 0 640 230" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="230" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <!-- Instance on Heap/Stack -->
        <text x="24" y="28" font-size="11" font-weight="800" fill="#18181B">OBJECT INSTANCE (Derived d)</text>
        <text x="24" y="42" font-size="9.5" fill="#71717A">Stack / Heap (24 bytes, 8-byte aligned)</text>
        
        <rect x="24" y="54" width="185" height="36" rx="8" fill="#18181B"/>
        <text x="36" y="70" font-size="10" font-weight="700" fill="#FFFFFF">vptr (8B)</text>
        <text x="36" y="83" font-size="8.5" fill="#A1A1AA">offset +0 → Derived::vtable</text>

        <rect x="24" y="96" width="185" height="34" rx="8" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="36" y="111" font-size="10" font-weight="700" fill="#18181B">int base_id (4B)</text>
        <text x="135" y="111" font-size="9" font-weight="600" fill="#D97706">pad (4B)</text>
        <text x="36" y="123" font-size="8.5" fill="#71717A">offset +8..+15</text>

        <rect x="24" y="136" width="185" height="34" rx="8" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="36" y="151" font-size="10" font-weight="700" fill="#18181B">double speed (8B)</text>
        <text x="36" y="163" font-size="8.5" fill="#71717A">offset +16..+23</text>

        <!-- Arrow vptr -> vtable -->
        <path d="M 209 72 C 250 72, 245 72, 282 72" stroke="#18181B" stroke-width="2" fill="none" marker-end="url(#arrow-dark)"/>

        <!-- Vtable in .rodata -->
        <text x="290" y="28" font-size="11" font-weight="800" fill="#18181B">VTABLE (.rodata - Read-Only)</text>
        <text x="290" y="42" font-size="9.5" fill="#71717A">1 bảng duy nhất cho mỗi class có virtual</text>

        <rect x="290" y="54" width="165" height="30" rx="7" fill="#F4F4F5" stroke="#D4D4D8"/>
        <text x="300" y="73" font-size="9.5" font-weight="700" fill="#52525B">[0] RTTI / type_info*</text>

        <rect x="290" y="88" width="165" height="30" rx="7" fill="#ECFDF5" stroke="#10B981"/>
        <text x="300" y="107" font-size="9.5" font-weight="700" fill="#065F46">[1] &amp;Derived::process()</text>

        <rect x="290" y="122" width="165" height="30" rx="7" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="300" y="141" font-size="9.5" font-weight="700" fill="#18181B">[2] &amp;Base::reset()</text>

        <rect x="290" y="156" width="165" height="30" rx="7" fill="#ECFDF5" stroke="#10B981"/>
        <text x="300" y="175" font-size="9.5" font-weight="700" fill="#065F46">[3] &amp;Derived::~Derived()</text>

        <!-- Code Section -->
        <path d="M 455 103 L 492 103" stroke="#059669" stroke-width="1.8" fill="none" marker-end="url(#arrow-green)"/>
        <rect x="498" y="54" width="122" height="132" rx="10" fill="#18181B"/>
        <text x="510" y="74" font-size="10" font-weight="800" fill="#FFFFFF">.text (Code)</text>
        <text x="510" y="96" font-size="9" fill="#34D399" font-family="monospace">Derived::process</text>
        <text x="510" y="112" font-size="8" fill="#A1A1AA">override</text>
        <text x="510" y="136" font-size="9" fill="#E4E4E7" font-family="monospace">Base::reset</text>
        <text x="510" y="152" font-size="8" fill="#A1A1AA">inherited</text>
        <text x="510" y="172" font-size="9" fill="#34D399" font-family="monospace">~Derived()</text>

        <!-- Bottom note -->
        <rect x="24" y="192" width="596" height="26" rx="8" fill="#FEF3C7"/>
        <text x="36" y="209" font-size="9.5" font-weight="700" fill="#92400E">⚡ Embedded Tip: Luôn sắp xếp member từ lớn → nhỏ (double → int → short → char) để giảm padding &amp; tiết kiệm RAM/Cache line!</text>
      </svg>
    `,
    sections: [
      {
        title: "Struct Alignment & Padding: Tại sao `sizeof(struct)` lớn hơn tổng các biến?",
        body: "CPU hiện đại (ARM64/x86) đọc RAM theo các khối 4 hoặc 8 bytes (word-aligned). Nếu một biến `double` (8 bytes) nằm ở địa chỉ không chia hết cho 8, CPU phải đọc 2 lần rồi ghép bit (hoặc văng `SIGBUS` trên một số kiến trúc RISC/ARM cũ).",
        points: [
          "**Quy tắc Alignment của member**: Địa chỉ offset của mỗi biến thành viên phải chia hết cho `alignof(member)` (ví dụ: `uint16_t` ở bội 2, `uint32_t` ở bội 4, `double`/pointer ở bội 8).",
          "**Quy tắc Tail Padding của struct**: Tổng kích thước `sizeof(Struct)` phải chia hết cho `alignof` của member lớn nhất để khi tạo mảng `Struct arr[10]`, phần tử `arr[1]` vẫn được căn lề đúng.",
          "**Cách tối ưu**: Sắp xếp member từ lớn xuống nhỏ (`double`/`pointer` → `int32_t` → `int16_t` → `uint8_t`) giúp giảm đáng kể RAM và tăng số phần tử vừa trong 1 CPU Cache Line (64 bytes)."
        ]
      },
      {
        title: "Cơ chế Dynamic Dispatch: Vtable và Vptr hoạt động thế nào lúc Runtime?",
        body: "Khi một class khai báo ít nhất một hàm `virtual`, compiler tự động thực hiện 2 thay đổi ngầm:",
        points: [
          "**Sinh bảng `vtable` (1 bảng duy nhất cho mỗi class)**: Lưu trong vùng nhớ chỉ đọc `.rodata`, chứa con trỏ tới RTTI (`type_info`) và mảng con trỏ hàm của tất cả hàm `virtual` của class đó.",
          "**Chèn con trỏ ẩn `vptr` (+8 bytes trên 64-bit) vào mỗi object**: Nằm ở offset `+0` của object. Constructor sẽ gán `vptr` trỏ vào `vtable` của đúng kiểu đang được khởi tạo.",
          "**Khi gọi `basePtr->process()`**: CPU thực hiện 2 bước dereference: (1) Đọc `vptr` từ `basePtr` để tìm `vtable`, (2) Tra đúng slot của `process` trong `vtable` rồi nhảy tới địa chỉ hàm."
        ]
      },
      {
        title: "Tại sao `virtual ~Base()` là bắt buộc và bẫy gọi virtual trong Constructor?",
        body: "Hai cơ chế cực kỳ hay bị hỏi xoáy trong phỏng vấn Senior C++:",
        points: [
          "**Destructor ảo**: Nếu `~Base()` không phải `virtual`, lệnh `delete basePtr` sẽ dùng Static Binding gọi thẳng `~Base()` → toàn bộ member/resource của `Derived` bị rò rỉ (Undefined Behavior).",
          "**Thứ tự khởi tạo & hủy**: Khi tạo `Derived`, `Base::Base()` chạy trước (lúc này `vptr` trỏ vào `Base::vtable`), sau đó mới tới `Derived::Derived()` (đổi `vptr` sang `Derived::vtable`). Vì vậy gọi hàm `virtual` trong Constructor hay Destructor **không bao giờ** gọi bản override của lớp con!"
        ]
      }
    ],
    code: `// ❌ Bad layout: 24 bytes (nhiều padding)
struct BadSensor {
    uint8_t  status;   // 1B + 7B pad
    double   value;    // 8B
    uint16_t id;       // 2B + 6B pad
};

// ✅ Optimal layout: 16 bytes (tiết kiệm 33% RAM & cache-friendly)
struct GoodSensor {
    double   value;    // 8B
    uint16_t id;       // 2B
    uint8_t  status;   // 1B + 5B tail pad
};

// ⚠️ Virtual destructor bắt buộc khi xóa qua Base*
class EcuBase {
public:
    virtual ~EcuBase() = default; // Không có → UB / Memory Leak!
    virtual void onFrame() = 0;
};`,
    pitfalls: [
      "Quên `virtual ~Base()` khi `delete basePtr` dẫn tới Undefined Behavior (destructor của Derived không chạy).",
      "Gọi hàm `virtual` trong Constructor hoặc Destructor KHÔNG gọi bản override của Derived vì tại thời điểm đó vptr đang trỏ tới vtable của Base!",
      "Dùng `__attribute__((packed))` bừa bãi trên ARM/RISC-V có thể gây unaligned memory fault hoặc giảm hiệu năng đọc gấp nhiều lần; chỉ dùng cho wire protocol/CAN/SOME-IP header rồi memcpy ra struct chuẩn.",
      "Dynamic dispatch (vtable lookup) cản trở compiler inlining và gây instruction cache miss trong vòng lặp real-time → cân nhắc CRTP (Static Polymorphism) hoặc `std::variant` ở hot-path."
    ]
  },
  {
    id: "cpp-smart-pointers",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    readTime: "4 phút",
    title: "Smart Pointers, Control Block & RAII Ownership",
    subtitle: "unique_ptr, shared_ptr, weak_ptr, make_shared vs new và bài toán Cyclic Reference",
    tldr: "Mặc định dùng `std::unique_ptr` (zero-overhead bằng raw pointer). Chỉ dùng `std::shared_ptr` khi thực sự cần chia sẻ ownership; luôn tạo bằng `std::make_shared` để gộp 1 lần cấp phát heap duy nhất cho cả Object + Control Block.",
    diagram: `
      <svg viewBox="0 0 640 215" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="215" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        
        <!-- Left: new T() -> 2 allocations -->
        <text x="22" y="26" font-size="10.5" font-weight="800" fill="#DC2626">❌ shared_ptr&lt;T&gt;(new T()) → 2 Heap Allocs</text>
        <rect x="22" y="40" width="120" height="58" rx="10" fill="#18181B"/>
        <text x="34" y="58" font-size="9.5" font-weight="700" fill="#FFFFFF">shared_ptr (16B)</text>
        <text x="34" y="74" font-size="8.5" fill="#A1A1AA">T* ptr</text>
        <text x="34" y="88" font-size="8.5" fill="#A1A1AA">ControlBlock* cb</text>

        <rect x="170" y="38" width="115" height="36" rx="8" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="180" y="54" font-size="9.5" font-weight="700" fill="#18181B">Alloc #1: Object T</text>
        <text x="180" y="66" font-size="8" fill="#71717A">nằm rải rác trên heap</text>

        <rect x="170" y="82" width="115" height="52" rx="8" fill="#FEF2F2" stroke="#FCA5A5"/>
        <text x="180" y="98" font-size="9" font-weight="700" fill="#991B1B">Alloc #2: ControlBlock</text>
        <text x="180" y="111" font-size="8" fill="#7F1D1D">strong_count (atomic)</text>
        <text x="180" y="123" font-size="8" fill="#7F1D1D">weak_count (atomic)</text>

        <line x1="142" y1="68" x2="168" y2="56" stroke="#18181B" stroke-width="1.5"/>
        <line x1="142" y1="84" x2="168" y2="102" stroke="#DC2626" stroke-width="1.5"/>

        <!-- Divider -->
        <line x1="312" y1="18" x2="312" y2="165" stroke="#E4E4E7" stroke-dasharray="4 4"/>

        <!-- Right: make_shared -> 1 allocation -->
        <text x="332" y="26" font-size="10.5" font-weight="800" fill="#059669">✅ std::make_shared&lt;T&gt;() → 1 Heap Alloc</text>
        <rect x="332" y="40" width="120" height="58" rx="10" fill="#18181B"/>
        <text x="344" y="58" font-size="9.5" font-weight="700" fill="#FFFFFF">shared_ptr (16B)</text>
        <text x="344" y="74" font-size="8.5" fill="#34D399">ptr ──┐</text>
        <text x="344" y="88" font-size="8.5" fill="#34D399">cb  ──┘</text>

        <rect x="476" y="40" width="144" height="96" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="486" y="57" font-size="9" font-weight="800" fill="#065F46">Single Contiguous Block</text>
        <rect x="485" y="64" width="126" height="30" rx="6" fill="#FFFFFF" stroke="#A7F3D0"/>
        <text x="493" y="83" font-size="8.5" font-weight="700" fill="#18181B">ControlBlock (strong/weak)</text>
        <rect x="485" y="98" width="126" height="30" rx="6" fill="#FFFFFF" stroke="#A7F3D0"/>
        <text x="493" y="117" font-size="8.5" font-weight="700" fill="#18181B">Object T (cache-local!)</text>

        <line x1="452" y1="74" x2="474" y2="85" stroke="#059669" stroke-width="1.8"/>

        <!-- Warning bar -->
        <rect x="22" y="152" width="598" height="48" rx="10" fill="#18181B"/>
        <text x="34" y="171" font-size="9.5" font-weight="700" fill="#FBBF24">⚠️ Trade-off của make_shared + weak_ptr:</text>
        <text x="34" y="187" font-size="9" fill="#E4E4E7">Nếu còn weak_ptr sống sau khi strong_count == 0, Object T bị gọi destructor (~T) nhưng bộ nhớ chưa free cho đến khi weak_count == 0!</text>
      </svg>
    `,
    sections: [
      {
        title: "Triết lý RAII & Tại sao `std::unique_ptr` là lựa chọn mặc định số 1",
        body: "**RAII (Resource Acquisition Is Initialization)** gắn chặt vòng đời tài nguyên (RAM, File Descriptor, Mutex, Socket) với vòng đời của object trên Stack — khi ra khỏi scope, Destructor tự động giải phóng tài nguyên kể cả khi có return sớm hoặc exception.",
        points: [
          "**`std::unique_ptr<T, Deleter>`**: Biểu diễn **Exclusive Ownership** (chỉ 1 chủ sở hữu duy nhất). Không thể copy, chỉ chuyển quyền qua `std::move()`. Khi dùng default deleter, kích thước bằng đúng 1 raw pointer (8 bytes) — **0% chi phí runtime**.",
          "**Custom Deleter không tốn RAM**: Dùng functor/struct stateless (như `FdDeleter`) thay vì function pointer giúp kích thước `unique_ptr` giữ nguyên 8 bytes nhờ Empty Base Optimization (EBO)."
        ]
      },
      {
        title: "Bên trong `std::shared_ptr`: Control Block & `make_shared` vs `new`",
        body: "`std::shared_ptr<T>` có kích thước gấp đôi raw pointer (16 bytes trên 64-bit) vì giữ 2 con trỏ: `T* ptr` và `ControlBlock* cb`.",
        points: [
          "**Control Block chứa gì?**: (1) `strong_count` (atomic — số `shared_ptr` đang sở hữu), (2) `weak_count` (atomic — số `weak_ptr` đang quan sát), (3) Custom deleter & allocator.",
          "**Khi dùng `shared_ptr<T>(new T())`**: Phải gọi `malloc`/`new` **2 lần riêng biệt** (1 cho Object `T`, 1 cho `ControlBlock`) → phân mảnh heap, tốn 2 cache miss.",
          "**Khi dùng `std::make_shared<T>()`**: Cấp phát **1 khối bộ nhớ liên tục duy nhất** chứa cả Control Block và Object `T` → nhanh hơn, cache-friendly và an toàn exception. Tuy nhiên nếu còn `weak_ptr` sống sau khi `strong_count == 0`, destructor `~T()` đã chạy nhưng khối RAM đó chỉ được `free` khi `weak_count == 0`."
        ]
      },
      {
        title: "`std::weak_ptr` & Giải quyết bài toán Cyclic Reference",
        body: "Nếu Object A giữ `shared_ptr<B>` và Object B lại giữ `shared_ptr<A>`, `strong_count` của cả hai không bao giờ giảm về 0 → **Memory Leak vĩnh viễn**.",
        points: [
          "Đổi một chiều (thường là con trỏ ngược về cha hoặc observer/cache) sang **`std::weak_ptr`** (chỉ tăng `weak_count`, không giữ sống object).",
          "Không thể dereference trực tiếp `weak_ptr`; phải gọi **`auto sp = wp.lock()`** — thao tác này kiểm tra và tăng `strong_count` một cách nguyên tử (thread-safe), trả về `shared_ptr` rỗng nếu object đã bị hủy."
        ]
      }
    ],
    code: `// Custom deleter cho Linux file descriptor / C resource với unique_ptr (Zero overhead!)
struct FdDeleter {
    void operator()(int* fd) const {
        if (fd && *fd >= 0) ::close(*fd);
        delete fd;
    }
};

// Phá vòng lặp tham chiếu (Cyclic Reference) bằng weak_ptr
struct Node {
    std::shared_ptr<Node> next;
    std::weak_ptr<Node>   prev; // Không tăng strong_count
    void usePrev() {
        if (auto p = prev.lock()) { // Thread-safe upgrade → shared_ptr
            /* dùng p an toàn */
        }
    }
};`,
    pitfalls: [
      "`shared_ptr` chỉ thread-safe cho **reference count** (atomic increment/decrement). Việc đọc/ghi cùng một đối tượng `shared_ptr` hoặc dữ liệu bên trong T từ 2 thread KHÔNG thread-safe (cần mutex hoặc `std::atomic<std::shared_ptr<T>>` trong C++20).",
      "KHÔNG BAO GIỜ tạo 2 `shared_ptr` độc lập từ cùng 1 raw pointer (`T* raw = new T; shared_ptr<T> a(raw); shared_ptr<T> b(raw);`) → Double Free! Dùng `std::enable_shared_from_this` nếu cần lấy `shared_ptr` từ `this`.",
      "Truyền `const std::shared_ptr<T>&` hay `T&`/`T*` vào hàm? Nếu hàm không tham gia sở hữu (ownership), hãy truyền `T&` hoặc `T*` để tránh atomic ref-count contention trên multi-core CPU."
    ]
  },
  {
    id: "cpp-move-semantics",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    readTime: "4 phút",
    title: "Move Semantics, Value Categories & Perfect Forwarding",
    subtitle: "lvalue, xvalue, prvalue, std::move, std::forward, Rule of 0/3/5 & RVO/NRVO",
    tldr: "`std::move` KHÔNG di chuyển gì cả — nó chỉ là `static_cast<T&&>` để báo compiler được phép gọi Move Constructor/Assignment. Luôn đánh dấu Move Constructor là `noexcept` để `std::vector` ưu tiên move thay vì copy khi reallocate.",
    diagram: `
      <svg viewBox="0 0 640 190" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="190" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="24" y="26" font-size="11" font-weight="800" fill="#18181B">C++17 VALUE CATEGORIES TAXONOMY</text>

        <!-- Root -->
        <rect x="260" y="34" width="120" height="28" rx="8" fill="#18181B"/>
        <text x="320" y="52" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF">expression</text>

        <!-- glvalue & rvalue -->
        <line x1="295" y1="62" x2="185" y2="84" stroke="#71717A" stroke-width="1.5"/>
        <line x1="345" y1="62" x2="455" y2="84" stroke="#71717A" stroke-width="1.5"/>

        <rect x="115" y="84" width="140" height="28" rx="8" fill="#E4E4E7"/>
        <text x="185" y="102" text-anchor="middle" font-size="10" font-weight="700" fill="#18181B">glvalue (có identity)</text>

        <rect x="385" y="84" width="140" height="28" rx="8" fill="#E4E4E7"/>
        <text x="455" y="102" text-anchor="middle" font-size="10" font-weight="700" fill="#18181B">rvalue (movable)</text>

        <!-- Leaf nodes -->
        <line x1="150" y1="112" x2="105" y2="132" stroke="#71717A" stroke-width="1.5"/>
        <line x1="220" y1="112" x2="320" y2="132" stroke="#059669" stroke-width="1.8"/>
        <line x1="420" y1="112" x2="320" y2="132" stroke="#059669" stroke-width="1.8"/>
        <line x1="490" y1="112" x2="535" y2="132" stroke="#71717A" stroke-width="1.5"/>

        <rect x="26" y="132" width="160" height="44" rx="10" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="106" y="150" text-anchor="middle" font-size="10" font-weight="800" fill="#18181B">lvalue</text>
        <text x="106" y="165" text-anchor="middle" font-size="8.5" fill="#71717A">Có tên, lấy được &amp;x (vd: int a)</text>

        <rect x="235" y="132" width="170" height="44" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
        <text x="320" y="150" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">xvalue (eXpiring)</text>
        <text x="320" y="165" text-anchor="middle" font-size="8.5" fill="#047857">std::move(a), static_cast&lt;T&amp;&amp;&gt;</text>

        <rect x="454" y="132" width="160" height="44" rx="10" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="534" y="150" text-anchor="middle" font-size="10" font-weight="800" fill="#18181B">prvalue (Pure rvalue)</text>
        <text x="534" y="165" text-anchor="middle" font-size="8.5" fill="#71717A">42, func(), T{} (C++17 copy elision)</text>
      </svg>
    `,
    sections: [
      {
        title: "Phân loại Value Categories trong C++17: lvalue, xvalue và prvalue",
        body: "Mọi biểu thức trong C++ đều được phân loại theo 2 câu hỏi: *(1) Có định danh / địa chỉ bộ nhớ không (`glvalue`)?* và *(2) Có thể bị lấy trộm tài nguyên để move không (`rvalue`)?*",
        points: [
          "**lvalue**: Có tên, lấy được địa chỉ `&x`, không thể tự động move (ví dụ: biến `int a`, tham số `CanBuffer& buf`).",
          "**prvalue (Pure rvalue)**: Giá trị tạm không có tên, sinh ra từ literal hoặc kết quả trả về của hàm (`42`, `CanBuffer{}`, `createBuffer()`). Từ C++17, prvalue áp dụng **Guaranteed Copy Elision** (khởi tạo trực tiếp tại nơi nhận, không copy cũng không move!).",
          "**xvalue (eXpiring value)**: Vừa có định danh vừa sắp hết vòng đời nên được phép move — điển hình là kết quả của `std::move(a)` hoặc `static_cast<T&&>(a)`."
        ]
      },
      {
        title: "Bản chất `std::move`, `noexcept` và NRVO",
        body: "Nhiều lập trình viên hiểu lầm `std::move` tự thực hiện việc di chuyển dữ liệu — thực tế không phải vậy:",
        points: [
          "**`std::move` chỉ là phép ép kiểu lúc compile**: `static_cast<std::remove_reference_t<T>&&>(x)`. Nó không sinh ra bất kỳ lệnh CPU nào; chính **Move Constructor** (nhận `T&&`) mới là nơi cướp con trỏ từ object cũ và gán lại `nullptr`.",
          "**Tại sao Move Constructor PHẢI có `noexcept`?**: Khi `std::vector` đầy và phải cấp phát mảng mới, nó gọi `std::move_if_noexcept`. Nếu Move có thể ném exception giữa chừng thì mảng cũ đã bị hỏng (vi phạm Strong Exception Safety), nên `vector` buộc phải **COPY** toàn bộ nếu thiếu `noexcept`!",
          "**Không viết `return std::move(local);`**: Trình biên dịch tự áp dụng **NRVO** (dựng biến `local` thẳng vào vùng nhớ của caller). Thêm `std::move` làm mất NRVO và ép chạy Move Constructor dư thừa."
        ]
      },
      {
        title: "Forwarding Reference (`T&&`) & Perfect Forwarding (`std::forward`)",
        body: "Khi viết template `template<typename T> void f(T&& x)`, `T&&` KHÔNG phải rvalue reference mà là **Forwarding (Universal) Reference** — nó có thể nhận cả lvalue lẫn rvalue nhờ quy tắc **Reference Collapsing** (`T& && → T&`, `T&& && → T&&`). Dùng `std::forward<T>(x)` để bảo toàn nguyên vẹn tính chất lvalue/rvalue khi truyền tiếp xuống hàm con."
      }
    ],
    code: `class CanBuffer {
    uint8_t* data_{nullptr};
    size_t   size_{0};
public:
    // Move Constructor — PHẢI có noexcept!
    CanBuffer(CanBuffer&& other) noexcept
        : data_(std::exchange(other.data_, nullptr)),
          size_(std::exchange(other.size_, 0)) {}

    // ❌ Sai lầm phổ biến: KHÔNG return std::move(local) vì phá hỏng NRVO!
    static CanBuffer create() {
        CanBuffer buf;
        return buf; // ✅ Compiler tự áp dụng NRVO (zero copy, zero move!)
    }
};

// Perfect Forwarding với Universal/Forwarding Reference (T&&)
template <typename T, typename... Args>
std::unique_ptr<T> make_ecu(Args&&... args) {
    return std::unique_ptr<T>(new T(std::forward<Args>(args)...));
}`,
    pitfalls: [
      "`std::move` trên biến `const T` sẽ âm thầm gọi **Copy Constructor** (vì `const T&&` bind vào `const T&`, không bind vào `T&&`) — lỗi hiệu năng rất khó phát hiện!",
      "Nếu Move Constructor KHÔNG có `noexcept`, `std::vector::push_back` khi resize sẽ buộc phải **COPY** toàn bộ phần tử cũ để đảm bảo strong exception safety guarantee.",
      "Đừng `return std::move(localVar);` — nó ngăn cản NRVO (Named Return Value Optimization). Hãy `return localVar;` bình thường."
    ]
  },
  {
    id: "cpp-concurrency-memory-model",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Expert",
    readTime: "5 phút",
    title: "C++ Concurrency, Lock-free Atomics & Memory Ordering",
    subtitle: "mutex, condition_variable (spurious wakeup), std::atomic & Acquire-Release semantics",
    tldr: "Trên ARM64 (Automotive SoC như Qualcomm Snapdragon, Renesas R-Car, TI Jacinto), CPU có Weak Memory Model — compiler và CPU đều có thể reorder lệnh đọc/ghi. `memory_order_acquire` / `release` tạo hàng rào đồng bộ (DMB trên ARM) giúp lock-free SPSC ring buffer cực nhanh và an toàn.",
    diagram: `
      <svg viewBox="0 0 640 205" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="205" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="24" y="26" font-size="11" font-weight="800" fill="#18181B">ACQUIRE - RELEASE SYNCHRONIZATION (HAPPENS-BEFORE)</text>

        <!-- Thread 1 Producer -->
        <rect x="24" y="42" width="240" height="106" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="38" y="62" font-size="10" font-weight="800" fill="#18181B">Thread 1 (Producer / CAN RX)</text>
        <text x="38" y="84" font-size="9.5" font-family="monospace" fill="#3F3F46">1. payload = read_can_frame();</text>
        <rect x="36" y="96" width="216" height="26" rx="6" fill="#18181B"/>
        <text x="44" y="113" font-size="9" font-family="monospace" fill="#34D399">2. ready.store(true, release);</text>
        <text x="38" y="137" font-size="8.5" fill="#71717A">Cấm mọi ghi phía trên trôi xuống dưới</text>

        <!-- Synchronizes-with arrow -->
        <path d="M 264 109 L 372 109" stroke="#059669" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#arrow-green)"/>
        <text x="318" y="98" text-anchor="middle" font-size="9" font-weight="800" fill="#059669">synchronizes-with</text>
        <text x="318" y="124" text-anchor="middle" font-size="8" fill="#71717A">ARM: STLR / LDAR</text>

        <!-- Thread 2 Consumer -->
        <rect x="378" y="42" width="238" height="106" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="392" y="62" font-size="10" font-weight="800" fill="#18181B">Thread 2 (Consumer / App)</text>
        <rect x="390" y="72" width="214" height="26" rx="6" fill="#18181B"/>
        <text x="398" y="89" font-size="9" font-family="monospace" fill="#60A5FA">3. while(!ready.load(acquire));</text>
        <text x="392" y="116" font-size="9.5" font-family="monospace" fill="#059669">4. process(payload); // SAFE!</text>
        <text x="392" y="137" font-size="8.5" fill="#71717A">Cấm mọi đọc phía dưới trôi lên trên</text>

        <!-- Bottom note -->
        <rect x="24" y="160" width="592" height="32" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/>
        <text x="36" y="180" font-size="9.5" font-weight="700" fill="#1E40AF">💡 Cache False Sharing: 2 atomic biến của 2 thread nằm cùng 64-byte cache line → dùng alignas(64) để tách rời!</text>
      </svg>
    `,
    sections: [
      {
        title: "C++ Memory Model & Tại sao ARM64 khó hơn x86?",
        body: "Để tối ưu tốc độ, cả **Compiler** lẫn **CPU (Out-of-Order Execution, Store Buffer)** đều có quyền đảo thứ tự các lệnh đọc/ghi không phụ thuộc nhau trên cùng 1 thread.",
        points: [
          "**x86-64 (Strong Memory Model — TSO)**: Phần cứng ít đảo lệnh, nên code thiếu barrier đôi khi vẫn chạy 'có vẻ đúng' trên PC.",
          "**ARM64 / RISC-V (Weak Memory Model — các SoC Automotive)**: CPU đảo lệnh Load/Store rất mạnh → code chạy đúng trên PC x86 nhưng sang board ARM64 lại gặp **Data Race** ngẫu nhiên sau vài tiếng chạy!",
          "**`std::atomic` + Memory Ordering**: Là hợp đồng chính thức với compiler và CPU để chèn đúng lệnh barrier (`LDAR`, `STLR`, `DMB` trên ARM64) tại chỗ cần thiết."
        ]
      },
      {
        title: "Hiểu rõ 4 mức Memory Ordering thực chiến",
        body: "Không phải lúc nào cũng cần `seq_cst` (chậm nhất), cũng không nên dùng `relaxed` bừa bãi:",
        points: [
          "**`memory_order_relaxed`**: Chỉ đảm bảo thao tác nguyên tử (không bị xé bit), KHÔNG đảm bảo thứ tự với biến khác. Dùng cho bộ đếm thống kê (counter) hoặc tăng `ref_count` của `shared_ptr`.",
          "**`memory_order_release` (ghi) + `memory_order_acquire` (đọc)**: Tạo quan hệ **Synchronizes-With (Happens-Before)**. Mọi lệnh ghi dữ liệu của Producer trước `store(release)` chắc chắn được nhìn thấy bởi Consumer sau `load(acquire)`. Cực chuẩn cho **Lock-Free SPSC Ring Buffer**.",
          "**`memory_order_seq_cst` (mặc định)**: Đảm bảo một thứ tự toàn cục duy nhất cho tất cả các thread — an toàn nhất nhưng tốn barrier mạnh nhất."
        ]
      },
      {
        title: "Mutex, Condition Variable (Spurious Wakeup) & Cache False Sharing",
        body: "Các lỗi kinh điển khi viết đa luồng C++ trên hệ thống nhúng:",
        points: [
          "**Spurious Wakeup & Lost Wakeup**: `cv.wait(lock, predicate)` dùng vòng lặp kiểm tra predicate để chống tỉnh dậy giả; và Producer phải giữ mutex khi sửa điều kiện để tránh Lost Wakeup.",
          "**Deadlock khi khóa nhiều Mutex**: Luôn dùng `std::scoped_lock(m1, m2)` (C++17) thay vì tự gọi `m1.lock(); m2.lock();` ở hai nơi theo thứ tự ngược nhau.",
          "**Cache False Sharing**: 2 biến atomic của 2 thread nằm trên cùng 1 Cache Line 64 bytes làm các core liên tục giành quyền sở hữu cache (giao thức MESI) → tách bằng `alignas(64)`."
        ]
      }
    ],
    code: `// ✅ Condition Variable luôn đi kèm predicate để chống Spurious Wakeup
std::mutex mtx;
std::condition_variable cv;
std::queue<CanFrame> q;

void consumer() {
    std::unique_lock<std::mutex> lk(mtx);
    cv.wait(lk, [&]{ return !q.empty(); }); // Không bao giờ dùng if()!
    auto frame = std::move(q.front());
    q.pop();
    lk.unlock(); // Unlock trước khi xử lý nặng để giảm lock contention
    handleFrame(frame);
}

// ✅ Tránh Deadlock khi khóa 2 mutex bằng std::scoped_lock (C++17)
void transfer(Account& a, Account& b) {
    std::scoped_lock lock(a.mtx, b.mtx); // Deadlock-avoidance algorithm
}`,
    pitfalls: [
      "`volatile` trong C++ KHÔNG phải cho multithreading (không atomic, không memory barrier). `volatile` chỉ dùng cho **MMIO registers** (memory-mapped hardware) hoặc `sig_atomic_t` trong signal handler.",
      "False Sharing: 2 thread ghi vào 2 biến atomic nằm liền kề trên cùng 1 cache line (64 bytes) làm cache liên tục bounce giữa các core (MESI protocol). Dùng `alignas(64)` (hoặc `std::hardware_destructive_interference_size`) để tách.",
      "Priority Inversion khi dùng `std::mutex` thường trong hệ thống Real-Time: thread priority thấp giữ mutex bị preempt bởi thread trung bình, làm thread priority cao phải chờ vô hạn → dùng `PTHREAD_PRIO_INHERIT` trên Linux RT."
    ]
  },
  {
    id: "cpp-modern-features",
    domain: "cpp",
    domainLabel: "Modern C++",
    level: "Senior",
    readTime: "4 phút",
    title: "Modern C++17/20 cho Embedded: constexpr, span, variant, CRTP",
    subtitle: "Zero-cost abstractions thay thế macro, raw pointer và dynamic polymorphism",
    tldr: "C++17/20 cực mạnh cho Embedded vì cho phép đẩy tính toán về Compile-Time (`constexpr`/`consteval`), loại bỏ heap allocation (`std::string_view`, `std::span`, `std::variant`, `std::optional`) và bỏ chi phí vtable bằng CRTP.",
    diagram: `
      <svg viewBox="0 0 640 165" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="640" height="165" rx="16" fill="#FAFAFA" stroke="#E4E4E7"/>
        <text x="22" y="25" font-size="11" font-weight="800" fill="#18181B">ZERO-COST ABSTRACTIONS IN EMBEDDED C++</text>
        
        <rect x="22" y="40" width="142" height="106" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="34" y="60" font-size="10" font-weight="800" fill="#18181B">constexpr / consteval</text>
        <text x="34" y="78" font-size="8.5" fill="#52525B">Tính bảng CRC32,</text>
        <text x="34" y="92" font-size="8.5" fill="#52525B">lookup table lúc biên</text>
        <text x="34" y="106" font-size="8.5" fill="#52525B">dịch → lưu .rodata</text>
        <text x="34" y="132" font-size="8.5" font-weight="700" fill="#059669">0 CPU runtime cost</text>

        <rect x="174" y="40" width="142" height="106" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="186" y="60" font-size="10" font-weight="800" fill="#18181B">std::span (C++20)</text>
        <text x="186" y="78" font-size="8.5" fill="#52525B">{T* ptr, size_t len}</text>
        <text x="186" y="92" font-size="8.5" fill="#52525B">Thay thế (uint8_t*, len)</text>
        <text x="186" y="106" font-size="8.5" fill="#52525B">Không copy, an toàn size</text>
        <text x="186" y="132" font-size="8.5" font-weight="700" fill="#059669">0 Heap Allocation</text>

        <rect x="326" y="40" width="142" height="106" rx="12" fill="#FFFFFF" stroke="#D4D4D8"/>
        <text x="338" y="60" font-size="10" font-weight="800" fill="#18181B">std::variant (C++17)</text>
        <text x="338" y="78" font-size="8.5" fill="#52525B">Type-safe union cho</text>
        <text x="338" y="92" font-size="8.5" fill="#52525B">State Machine / Event</text>
        <text x="338" y="106" font-size="8.5" fill="#52525B">Stack-allocated</text>
        <text x="338" y="132" font-size="8.5" font-weight="700" fill="#059669">No virtual / no new</text>

        <rect x="478" y="40" width="140" height="106" rx="12" fill="#18181B"/>
        <text x="490" y="60" font-size="10" font-weight="800" fill="#FFFFFF">CRTP / Concepts</text>
        <text x="490" y="78" font-size="8.5" fill="#D4D4D8">Static Polymorphism</text>
        <text x="490" y="92" font-size="8.5" fill="#D4D4D8">cho HAL / Driver API</text>
        <text x="490" y="106" font-size="8.5" fill="#D4D4D8">Full compiler inlining</text>
        <text x="490" y="132" font-size="8.5" font-weight="700" fill="#34D399">No vtable overhead</text>
      </svg>
    `,
    sections: [
      {
        title: "Đẩy tính toán về Compile-Time với `constexpr` và `consteval`",
        body: "Trong Embedded/Automotive, chu kỳ CPU và RAM cực kỳ quý giá. `constexpr` (C++11–20) và `consteval` (C++20 — bắt buộc chạy ở compile-time) cho phép thay thế hoàn toàn `#define` macro thiếu type-safety.",
        points: [
          "Tạo sẵn bảng tra cứu **CRC-8/CRC-32**, hệ số lọc tín hiệu, hoặc kiểm tra kích thước CAN payload ngay lúc biên dịch → lưu thẳng vào Flash (`.rodata`), **0 chu kỳ CPU lúc chạy**.",
          "Kết hợp `static_assert` giúp bắt lỗi cấu hình struct/alignment ngay khi compile thay vì để crash trên xe."
        ]
      },
      {
        title: "Loại bỏ Heap Allocation: `std::span`, `std::string_view`, `std::variant`",
        body: "Chuẩn **MISRA C++ / AUTOSAR C++14** cấm cấp phát động (`new`/`malloc`) trong vòng lặp runtime để tránh phân mảnh bộ nhớ và độ trễ không tất định:",
        points: [
          "**`std::span<T>` (C++20)**: Khung nhìn không sở hữu (`{T* ptr, size_t len}`) bọc mảng C, `std::array` hoặc `std::vector` — thay thế cặp tham số `(uint8_t* buf, size_t len)` dễ gây lỗi tràn bộ đệm mà không tốn copy hay heap.",
          "**`std::string_view` (C++17)**: Tham chiếu chuỗi zero-copy; lưu ý **không đảm bảo kết thúc bằng `\\0`**.",
          "**`std::variant<Ts...>` (C++17)**: Tagged union an toàn kiểu, cấp phát hoàn toàn trên Stack — cực mạnh để cài đặt **Finite State Machine** hoặc **Error Handling không cần Exception** (`-fno-exceptions`) thay cho kế thừa `virtual` + `new`."
        ]
      },
      {
        title: "Static Polymorphism với CRTP & C++20 Concepts",
        body: "Khi viết lớp HAL (CAN, SPI, I2C driver) nơi kiểu phần cứng đã biết rõ lúc biên dịch, **CRTP (`class Impl : public Base<Impl>`)** giúp đa hình tại compile-time: không tốn con trỏ `vptr`, compiler inline trực tiếp thân hàm `sendImpl()` → tốc độ ngang hàm C thuần nhưng kiến trúc vẫn sạch sẽ theo OOP."
      }
    ],
    code: `// Static Polymorphism với CRTP cho HAL Driver (không tốn vtable!)
template <typename Derived>
class CanDriverBase {
public:
    bool send(std::span<const uint8_t> payload) {
        return static_cast<Derived*>(this)->sendImpl(payload);
    }
};

class SocketCanDriver : public CanDriverBase<SocketCanDriver> {
public:
    bool sendImpl(std::span<const uint8_t> payload) { /* write(sock, ...) */ return true; }
};

// Error handling không cần Exception (-fno-exceptions) trên Embedded
// C++23 std::expected<T, E> hoặc pattern Result<T, ErrorCode> với std::variant
enum class CanErr { Timeout, BusOff, InvalidLen };
using ParseResult = std::variant<CanSignal, CanErr>;`,
    pitfalls: [
      "`std::string_view` KHÔNG đảm bảo null-terminated (`\\0`)! Đừng bao giờ truyền `sv.data()` thẳng vào các C API kiểu `printf(\"%s\", sv.data())` hoặc `open(sv.data(), ...)`.",
      "Dangling `std::string_view` / `std::span`: chúng chỉ là non-owning view, nếu buffer gốc bị destroy thì truy cập vào sẽ là UB.",
      "`std::function` có thể cấp phát động trên heap (nếu lambda capture vượt quá Small Buffer Optimization ~16–32 bytes) → trong code RT tránh dùng `std::function`, ưu tiên template callable hoặc function pointer."
    ]
  }
];
