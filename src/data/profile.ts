import type { Locale } from "@lib/i18n";

export const identity = {
  name: "Muhammad Hanif",
  location: "Jakarta, Indonesia",
  email: "hanifeij@yahoo.co.id",
  github: "https://github.com/hanipcode",
  linkedin: "https://linkedin.com/in/hanifeij",
  x: "https://x.com/hanipcode",
  xHandle: "@hanipcode",
} as const;

export const profileByLocale = {
  en: {
    role: "Lead Software Engineer",
    metaTitle: "Muhammad Hanif | Lead Software Engineer",
    metaDescription:
      "Lead software engineer building products users love and scalable foundations across frontend, backend, and engineering teams.",
    hero: {
      headline: "I build products users love and systems teams can scale.",
      introduction:
        "My name is Hanif. I lead the frontend team at Xenith, and I'm exploring AI engineering while building Supernala, a platform for Grok-like bots. I'm also training to become a design engineer.",
      availability:
        "Open to lead engineering roles and selected consulting work",
      reach:
        "You can reach me at {x} and via {email}. You can see some of my code on {github}, and where I have worked on {linkedin}.",
    },
    showcasesLabel: "Projects",
    hireSlot: {
      label: "Email me about working together",
      tooltip: "Your company can fill this space if you hire me.",
      subject: "Working together",
    },
    showcases: {
      xenith: {
        caption:
          "Hanif joined {project}, a cross-border payments platform, as its founding frontend engineer. He built Xenith UI, the frontend monorepo, CI/CD and Node.js BFF APIs that its three products now share.",
        meta: "Xenith · 2024–present",
        roomLabel:
          "Four small cardboard dioramas on one table: people in Cambodia and Vietnam pay on their phones, someone in Europe receives the money at a café, and in Indonesia one person pays while another receives",
        flowLabel:
          "Money flows through Xenith: from Cambodia and Vietnam into Xenith, and out to Europe and Indonesia; Indonesia both pays and receives.",
        countries: { cambodia: "Cambodia", vietnam: "Vietnam", europe: "Europe", indonesia: "Indonesia" },
      },
      midtrans: {
        caption:
          "At Gojek, Hanif worked on the {project} merchant dashboard, moving a mature Rails app to React piece by piece. Bridge components let merchants keep selling while the screens changed underneath them.",
        meta: "Gojek / Midtrans · 2022–2023",
        roomLabel:
          "A torn cardboard diorama: on one side a coffee shop owner works at her Midtrans dashboard in the back office; on the other, a customer pays at the counter by scanning a QRIS code, and paper money flies across the tear",
        migrationLabel: "Migrating the merchant dashboard from Rails to React",
        bridgeNote:
          "To ease the migration, Hanif built react-bridge, which lets React components run inside Rails pages.",
      },
      hlwint: {
        caption:
          "Hanif's career started at {project}, a live-streaming app for Myanmar: bringing live video to React Native while React Native was still young, and porting the beauty filter to a native iOS module.",
        meta: "HlwintLive · First role",
        roomLabel:
          "A torn cardboard diorama: on one side a young woman streams live from her bedroom; on the other, friends at a Myanmar teashop watch her on a phone, and paper hearts float across the tear",
        liveLabel: "HlwintLive live stream: the streamer waving at her viewers",
        host: "Thandar",
        say: "Say something…",
        heart: "Send a heart",
        filter: "Face filter",
        filterOn: "Face filter on: a top hat floats above the head",
        filterOff: "Face filter off",
        tryCamera: "Go Live",
        cameraNote: "Runs on your device. Nothing is uploaded.",
        stopCamera: "Turn off camera",
        cameraStarting: "Starting your camera…",
        cameraLoading: "Loading…",
        cameraStarted: "You're live. Tap the sparkle button for the top hat.",
        cameraError: "Couldn't open the camera.",
        cameraLabel: "Your camera, mirrored, with HlwintLive's face filter",
        you: "You",
        comments: ["Kyaw: Mingalaba from Yangon! 👋", "Su: so pretty ✨", "Min: 🔥🔥🔥", "Aye: sing a song please!", "Zaw: sent 100 coins 💰"],
      },
      shopeepoly: {
        caption:
          "Hanif led the five engineers behind {project}, the Monopoly game inside Shopee that reached one million daily players. Its Lebaran board sent Choki racing to the THR box.",
        meta: "Shopee Games · 2020–2022",
        roll: "Roll the dice",
        rolled: "Rolled {a} and {b}",
        roomLabel:
          "A cardboard living room on Lebaran day: relatives chat about Shopee games, an uncle brings out ketupat, kids play a board game on the rug, mom cooks, and a phone on the kitchen counter is open to ShopeePoly",
        gameLabel: "A toy ShopeePoly board with Choki the chicken, the THR box, and two dice",
      },
    },
    consulting: {
      eyebrow: "Consulting",
      items: [
        {
          company: "Ieko Media",
          role: "Full-stack Engineer Consultant",
          period: "Three-month engagement",
          title:
            "Lower infrastructure cost, faster releases, and clearer engineering foundations.",
          introduction:
            "Worked across frontend, backend, and DevOps while mentoring the engineering team and replacing an increasingly expensive managed platform.",
          metrics: [
            { value: "$700+ → <$100", label: "monthly infrastructure cost" },
            { value: "10 → 5 min", label: "deployment time" },
          ],
          description:
            "Moved the platform to Docker, Caddy, Portainer, and a DigitalOcean Droplet; introduced automated CI/CD; and created a reusable monorepo foundation with shared development guidelines.",
          tags: ["Full stack", "DevOps", "Monorepo", "Mentoring"],
        },
        {
          company: "DesignFiles.co",
          role: "Frontend Engineer Consultant",
          period: "Jun 2021 - Dec 2022",
          title: "Bringing modern product experiences to a mature Rails stack.",
          introduction:
            "Worked as the company’s only frontend consultant inside a mature Rails codebase, using Ruby templates, Sass, Gulp, and vanilla JavaScript without relying on a framework rewrite.",
          metrics: [],
          description:
            "Made the core application responsive across mobile and desktop and built an interactive video-tutorial experience, delivering modern UX within the constraints of a proven legacy stack.",
          tags: [
            "Ruby templates",
            "Sass",
            "Gulp",
            "Vanilla JavaScript",
            "Legacy modernization",
          ],
        },
      ],
    },
    career: {
      eyebrow: "Career",
      items: [
        {
          company: "Xenith",
          role: "Lead Frontend Engineer / Full-stack Engineer",
          period: "May 2024 - Present",
          description:
            "Cross-border payments, design systems, frontend monorepos, Node.js BFF APIs, and frontend delivery on AWS.",
        },
        {
          company: "Fungsi",
          role: "Founder / Independent AI Engineer",
          period: "Nov 2025 - May 2026",
          description:
            "An independent lab for coding agents, AI gateways, application deployment, and low-cost infrastructure.",
        },
        {
          company: "Gojek / Midtrans",
          role: "Senior Frontend Engineer",
          period: "Apr 2022 - Jun 2023",
          description:
            "Payment product modernization and incremental frontend migration.",
        },
        {
          company: "Shopee Games",
          role: "Expert Software Engineer / Team Lead",
          period: "Apr 2020 - Jan 2022",
          description:
            "High-traffic game systems, regional delivery, performance, and team leadership.",
        },
      ],
      earlier:
        "Earlier work included property platforms, React Native commerce products, and a live-streaming app with a custom native iOS beauty-filter module.",
    },
    writing: {
      eyebrow: "Writing",
      viewAll: "Browse every article",
      empty: "New essays are being drafted. The archive will live here.",
    },
    contact: {
      eyebrow: "Start a conversation",
      description:
        "I’m open to lead engineering roles and selected consulting work across frontend, backend, platform foundations, and delivery.",
      copyEmail: "Copy email address",
      copied: "Email copied",
    },
  },
  id: {
    role: "Lead Software Engineer",
    metaTitle: "Muhammad Hanif | Lead Software Engineer",
    metaDescription:
      "Lead software engineer yang membangun produk yang disukai pengguna dan fondasi yang skalabel di frontend, backend, dan tim engineering.",
    hero: {
      headline:
        "Saya membangun produk yang disukai pengguna dan sistem yang skalabel.",
      introduction:
        "Nama saya Hanif. Saya memimpin tim frontend di Xenith, dan sedang mendalami AI engineering sambil membangun Supernala, platform bot seperti Grok. Saya juga sedang berlatih menjadi design engineer.",
      availability:
        "Terbuka untuk peran lead engineering dan proyek konsultasi pilihan",
      reach:
        "Anda bisa menghubungi saya di {x} dan lewat {email}. Sebagian kode saya ada di {github}, dan riwayat kerja saya di {linkedin}.",
    },
    showcasesLabel: "Proyek",
    hireSlot: {
      label: "Kirim email untuk bekerja sama",
      tooltip: "Perusahaanmu bisa mengisi tempat ini kalau merekrut saya.",
      subject: "Bekerja sama",
    },
    showcases: {
      xenith: {
        caption:
          "Hanif bergabung dengan {project}, platform pembayaran lintas negara, sebagai engineer frontend pertamanya. Ia membangun Xenith UI, monorepo frontend, CI/CD, dan API Node.js BFF yang kini dipakai bersama oleh tiga produknya.",
        meta: "Xenith · 2024–sekarang",
        roomLabel:
          "Empat diorama kardus kecil di satu meja: orang di Kamboja dan Vietnam membayar lewat ponsel, seseorang di Eropa menerima uangnya di sebuah kafe, dan di Indonesia satu orang membayar sementara yang lain menerima",
        flowLabel:
          "Uang mengalir lewat Xenith: dari Kamboja dan Vietnam masuk ke Xenith, dan keluar ke Eropa dan Indonesia; Indonesia membayar sekaligus menerima.",
        countries: { cambodia: "Kamboja", vietnam: "Vietnam", europe: "Eropa", indonesia: "Indonesia" },
      },
      midtrans: {
        caption:
          "Di Gojek, Hanif mengerjakan dashboard merchant {project}, memindahkan aplikasi Rails yang matang ke React sedikit demi sedikit. Komponen jembatan membuat merchant tetap berjualan selagi layarnya berganti di belakang layar.",
        meta: "Gojek / Midtrans · 2022–2023",
        roomLabel:
          "Diorama kardus yang robek: di satu sisi pemilik kedai kopi bekerja di depan dashboard Midtrans di ruang belakang; di sisi lain, pelanggan membayar di kasir dengan memindai QRIS, dan uang kertas beterbangan melintasi robekan",
        migrationLabel: "Migrasi dashboard merchant dari Rails ke React",
        bridgeNote:
          "Untuk memudahkan migrasi, Hanif membuat react-bridge, sehingga komponen React bisa dipakai di halaman Rails.",
      },
      hlwint: {
        caption:
          "Karier Hanif dimulai di {project}, aplikasi live streaming untuk Myanmar: membawa siaran video langsung ke React Native saat React Native masih sangat awal, dan memindahkan filter kecantikannya ke modul iOS native.",
        meta: "HlwintLive · Peran pertama",
        roomLabel:
          "Diorama kardus yang robek: di satu sisi seorang perempuan siaran langsung dari kamarnya; di sisi lain, teman-teman di kedai teh Myanmar menontonnya lewat ponsel, dan hati dari kertas melayang melintasi robekan",
        liveLabel: "Siaran langsung HlwintLive: sang streamer melambai ke penontonnya",
        host: "Thandar",
        say: "Tulis sesuatu…",
        heart: "Kirim hati",
        filter: "Filter wajah",
        filterOn: "Filter wajah aktif: topi melayang di atas kepala",
        filterOff: "Filter wajah mati",
        tryCamera: "Mulai Live",
        cameraNote: "Berjalan di perangkatmu. Tidak ada yang diunggah.",
        stopCamera: "Matikan kamera",
        cameraStarting: "Menyalakan kameramu…",
        cameraLoading: "Memuat…",
        cameraStarted: "Kamu sedang siaran. Ketuk tombol kilau untuk topinya.",
        cameraError: "Kamera tidak bisa dibuka.",
        cameraLabel: "Kameramu, dicerminkan, dengan filter wajah HlwintLive",
        you: "Kamu",
        comments: ["Kyaw: Mingalaba dari Yangon! 👋", "Su: cantik banget ✨", "Min: 🔥🔥🔥", "Aye: nyanyi dong!", "Zaw: kirim 100 koin 💰"],
      },
      shopeepoly: {
        caption:
          "Hanif memimpin lima engineer di balik {project}, game Monopoli di dalam Shopee yang mencapai satu juta pemain harian. Papan Lebarannya mengajak Choki berlomba ke Kotak THR.",
        meta: "Shopee Games · 2020–2022",
        roll: "Lempar dadu",
        rolled: "Dadu {a} dan {b}",
        roomLabel:
          "Ruang keluarga dari kardus di hari Lebaran: kerabat mengobrol soal game Shopee, paman membawa ketupat, anak-anak bermain monopoli di karpet, ibu memasak, dan ponsel di meja dapur membuka ShopeePoly",
        gameLabel: "Papan ShopeePoly mainan dengan Choki si ayam, Kotak THR, dan dua dadu",
      },
    },
    consulting: {
      eyebrow: "Konsultasi",
      items: [
        {
          company: "Ieko Media",
          role: "Konsultan Full-stack Engineer",
          period: "Proyek tiga bulan",
          title:
            "Biaya infrastruktur lebih rendah, rilis lebih cepat, dan fondasi engineering lebih jelas.",
          introduction:
            "Bekerja di frontend, backend, dan DevOps sambil membimbing tim engineering dan mengganti managed platform yang biayanya terus meningkat.",
          metrics: [
            { value: "$700+ → <$100", label: "biaya infrastruktur bulanan" },
            { value: "10 → 5 menit", label: "waktu deployment" },
          ],
          description:
            "Memindahkan platform ke Docker, Caddy, Portainer, dan DigitalOcean Droplet; menambahkan CI/CD otomatis; serta membuat fondasi monorepo yang dapat digunakan ulang dengan panduan pengembangan bersama.",
          tags: ["Full stack", "DevOps", "Monorepo", "Mentoring"],
        },
        {
          company: "DesignFiles.co",
          role: "Konsultan Frontend Engineer",
          period: "Jun 2021 - Des 2022",
          title:
            "Menghadirkan pengalaman produk modern di atas stack Rails yang matang.",
          introduction:
            "Bekerja sebagai satu-satunya konsultan frontend di dalam codebase Rails yang matang, menggunakan template Ruby, Sass, Gulp, dan vanilla JavaScript tanpa mengandalkan penulisan ulang dengan framework baru.",
          metrics: [],
          description:
            "Membuat aplikasi utama responsif di mobile dan desktop serta membangun pengalaman tutorial video interaktif, menghadirkan UX modern dalam batasan stack legacy yang telah teruji.",
          tags: [
            "Template Ruby",
            "Sass",
            "Gulp",
            "Vanilla JavaScript",
            "Modernisasi legacy",
          ],
        },
      ],
    },
    career: {
      eyebrow: "Karier",
      items: [
        {
          company: "Xenith",
          role: "Lead Frontend Engineer / Full-stack Engineer",
          period: "Mei 2024 - Sekarang",
          description:
            "Pembayaran lintas negara, design system, monorepo frontend, BFF API Node.js, dan delivery frontend di AWS.",
        },
        {
          company: "Fungsi",
          role: "Founder / Independent AI Engineer",
          period: "Nov 2025 - Mei 2026",
          description:
            "Lab independen untuk coding agent, AI gateway, deployment aplikasi, dan infrastruktur berbiaya rendah.",
        },
        {
          company: "Gojek / Midtrans",
          role: "Senior Frontend Engineer",
          period: "Apr 2022 - Jun 2023",
          description:
            "Modernisasi produk pembayaran dan migrasi frontend bertahap.",
        },
        {
          company: "Shopee Games",
          role: "Expert Software Engineer / Team Lead",
          period: "Apr 2020 - Jan 2022",
          description:
            "Sistem game berskala tinggi, delivery regional, performa, dan leadership tim.",
        },
      ],
      earlier:
        "Pekerjaan sebelumnya mencakup platform properti, produk commerce React Native, dan aplikasi live-streaming dengan modul beauty filter native untuk iOS.",
    },
    writing: {
      eyebrow: "Tulisan",
      viewAll: "Lihat semua tulisan",
      empty: "Esai baru sedang disusun. Arsipnya akan hadir di sini.",
    },
    contact: {
      eyebrow: "Mulai percakapan",
      description:
        "Saya terbuka untuk peran lead engineering dan proyek konsultasi pilihan di frontend, backend, fondasi platform, dan delivery.",
      copyEmail: "Salin alamat email",
      copied: "Email tersalin",
    },
  },
} as const satisfies Record<Locale, object>;
