    document.addEventListener("DOMContentLoaded", function () {

    // ======================================================================
    // 1. تحميل سجلات النادي + فحص الاشتراك بالعربية والإنجليزية (Tracker)
    // ======================================================================
    let gymMembersDatabase = [];
    let currentLang = "en";

    const trackerSection = document.getElementById("tracker");
    const searchForm = trackerSection.querySelector("form");
    const inputs = trackerSection.querySelectorAll("input");
    const nameInput = inputs[0];
    const nationalIdInput = inputs[1];
    const searchBtn = trackerSection.querySelector("button");
    const tableCells = trackerSection.querySelectorAll("tbody td");

    function normalizeDigits(str) {
        return String(str || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\s+/g, "").trim();
    }

    function normalizeText(str) {
        return String(str || "").toLowerCase().trim().replace(/\s+/g, " ")
            .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
    }

    function findGymMember(inputName, inputId) {
        const cleanName = normalizeText(inputName);
        const cleanId = normalizeDigits(inputId);

        return gymMembersDatabase.find(member => {
            const matchEn = member.name && normalizeText(member.name) === cleanName;
            const matchAr = member.nameAr && normalizeText(member.nameAr) === cleanName;
            const matchId = normalizeDigits(member.nationalId) === cleanId;
            return (matchEn || matchAr) && matchId;
        });
    }

        function normalizeText(str) {
        return String(str || "").toLowerCase().trim()
            .replace(/-/g, " ")
            .replace(/\s+/g, " ")
            .replace(/[أإآ]/g, "ا")
            .replace(/ة/g, "ه")
            .replace(/ى/g, "ي");
    }

    fetch(`members.json?v=${Date.now()}`)
        .then(response => response.json())
        .then(data => {
            gymMembersDatabase = data;
            searchMemberSubscription();
        })
        .catch(error => console.error("Error loading members.json:", error));

    function clearTableToDashes() {
        tableCells.forEach(cell => {
            cell.textContent = "---";
            cell.style.color = "#ffffff";
        });
    }

    function searchMemberSubscription(event) {
        if (event) event.preventDefault();

        const enteredName = nameInput.value;
        const enteredId = nationalIdInput.value;

        if (!enteredName.trim() || !enteredId.trim()) {
            clearTableToDashes();
            return;
        }

        const foundMember = findGymMember(enteredName, enteredId);

        if (!foundMember) {
            clearTableToDashes();
            alert(currentLang === "ar"
                ? "❌ لم يتم العثور على اشتراك مطابق. يرجى التأكد من الاسم والرقم الوطني."
                : "❌ No subscription record found matching this Name and National ID.");
            return;
        }

        const startDate = new Date(foundMember.startDate);
        const endDate = new Date(foundMember.endDate);

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        const remainingDays = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        const format = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

        tableCells[0].textContent = (currentLang === "ar" && foundMember.nameAr) ? foundMember.nameAr : foundMember.name;
        tableCells[1].textContent = format(startDate);
        tableCells[2].textContent = format(endDate);
        tableCells[3].textContent = currentLang === "ar"
            ? foundMember.duration.replace("Months", "أشهر").replace("Month", "شهر")
            : foundMember.duration;

        if (remainingDays <= 0) {
            tableCells[4].textContent = currentLang === "ar" ? "٠ أيام" : "0 Days";
            tableCells[5].textContent = currentLang === "ar" ? "منتهي ✖" : "Expired ✖";
            tableCells[5].style.color = "#e60000";
        } else {
            tableCells[4].textContent = currentLang === "ar" ? `${remainingDays} يوم` : `${remainingDays} Days`;
            tableCells[5].textContent = currentLang === "ar"
                ? (remainingDays <= 7 ? "قارب على الانتهاء ⚠️" : "نشط ✅")
                : (remainingDays <= 7 ? "Expiring Soon ⚠️" : "Active ✅");
            tableCells[5].style.color = remainingDays <= 7 ? "#ffa500" : "#2ecc71";
        }
    }

    if (searchBtn) searchBtn.addEventListener("click", searchMemberSubscription);
    if (searchForm) searchForm.addEventListener("submit", searchMemberSubscription);

    // ======================================================================
    // 4. تفاعل تكبير صور المعرض (Gallery) عند الضغط عليها
    // ======================================================================
    const galleryImages = document.querySelectorAll("#gallery img");

    galleryImages.forEach(function (img) {
        img.style.cursor = "zoom-in";
        img.addEventListener("click", function () {
            // فتح الصورة في نافذة عرض كبيرة بسيطة (Lightbox)
            const overlay = document.createElement("div");
            overlay.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.9); display:flex; align-items:center; justify-content:center; z-index:9999; cursor:zoom-out;";

            const bigImg = document.createElement("img");
            bigImg.src = img.src;
            bigImg.alt = img.alt;
            bigImg.style.cssText = "max-width:90%; max-height:85%; border:3px solid #e60000; border-radius:10px;";

            overlay.appendChild(bigImg);
            document.body.appendChild(overlay);

            // إغلاق الصورة عند الضغط في أي مكان
            overlay.addEventListener("click", function () {
                overlay.remove();
            });
        });
    });

        // تحريك شريط صور النادي بالأسهم
    const gallerySlider = document.getElementById("gallerySlider");
    const prevBtn = document.getElementById("prevSlide");
    const nextBtn = document.getElementById("nextSlide");

    if (gallerySlider && prevBtn && nextBtn) {
        nextBtn.addEventListener("click", function () {
            gallerySlider.scrollBy({ left: 340, behavior: "smooth" });
        });

        prevBtn.addEventListener("click", function () {
            gallerySlider.scrollBy({ left: -340, behavior: "smooth" });
        });
    }

        // فتح وإغلاق قائمة الموبايل عند الضغط على زر ☰
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mainNav = document.getElementById("mainNav");

    if (mobileMenuBtn && mainNav) {
        mobileMenuBtn.addEventListener("click", function () {
            mainNav.classList.toggle("open");
        });

        // إغلاق القائمة تلقائياً عند اختيار أي قسم
        mainNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", function () {
                mainNav.classList.remove("open");
            });
        });
    }

    // ======================================================================
    // 6. نظام آراء المشتركين الموثّق المشترك بين جميع الأجهزة (موبايل ولابتوب)
    // ======================================================================
    const JSONBIN_BIN_ID = "6b16d8339ae09061bb9dec13";
    const JSONBIN_API_KEY = "$2a$10$8Sm/UGXcvhhc9I2gtigFB.7mZEHFWDqu7SD0YAhjvHNSe2PscPjEC";

    const jbHost = ["api", "jsonbin", "io"].join(".");
    const JSONBIN_URL = `https://${jbHost}/v3/b/${JSONBIN_BIN_ID}`;
    const feedbackForm = document.getElementById("feedbackForm");
    const reviewsList = document.getElementById("reviewsList");
    const toggleReviewsBtn = document.getElementById("toggleReviewsBtn");

    const MAX_VISIBLE_REVIEWS = 2;
    let showAllReviews = false;
    let allReviews = [];

    function renderReviews() {
        if (!reviewsList) return;
        reviewsList.innerHTML = "";
         const approvedReviews = allReviews.filter(rev => rev.status === "approved");

        if (approvedReviews.length === 0) {
            reviewsList.innerHTML = `<p style="color: var(--light-gray); grid-column: 1 / -1;">${
                currentLang === "ar"
                    ? "لا توجد تقييمات بعد. كن أول مشترك يشاركنا رأيه!"
                    : "No reviews yet. Be the first Fusion Gym member to share your feedback!"
            }</p>`;
            if (toggleReviewsBtn) toggleReviewsBtn.style.display = "none";
            return;
        }

        const reviewsToDisplay = showAllReviews ? approvedReviews : approvedReviews.slice(0, MAX_VISIBLE_REVIEWS);

        reviewsToDisplay.forEach(rev => {
            const stars = "⭐".repeat(rev.rating);
            const badgeText = currentLang === "ar" ? "مشترك موثّق ✓" : "Verified Member ✓";
            const displayedText = rev.isTranslated && rev.translatedComment ? rev.translatedComment : rev.comment;

            const btnLabel = rev.isTranslated
                ? (currentLang === "ar" ? "عرض النص الأصلي" : "Show Original")
                : (currentLang === "ar" ? "ترجمة" : "Translate");

            const card = document.createElement("div");
            card.className = "review-card";
            card.innerHTML = `
                <div class="review-header">
                    <span class="review-author">${rev.name}</span>
                    <span class="verified-badge">${badgeText}</span>
                </div>
                <div class="review-stars">${stars}</div>
                <p class="review-text">"${displayedText}"</p>
                <button type="button" class="translate-review-btn">${btnLabel}</button>
            `;

            // برمجة زر ترجمة التعليق الفورية
            const trBtn = card.querySelector(".translate-review-btn");
            trBtn.addEventListener("click", async function () {
                this.blur();
                if (rev.translatedComment) {
                    rev.isTranslated = !rev.isTranslated;
                    renderReviews();
                    return;
                }

                const isArabicText = /[\u0600-\u06FF]/.test(rev.comment);
                const sourceLang = isArabicText ? "ar" : "en";
                const targetLang = isArabicText ? "en" : "ar";

                trBtn.textContent = currentLang === "ar" ? "جاري الترجمة..." : "Translating...";
                trBtn.disabled = true;

                try {
                    const host = ["api", "mymemory", "translated", "net"].join(".");
                    const fullUrl = `https://${host}/get?q=${encodeURIComponent(rev.comment)}&langpair=${sourceLang}|${targetLang}`;
                    const res = await fetch(fullUrl);
                    const data = await res.json();
                    if (data && data.responseData && data.responseData.translatedText) {
                        rev.translatedComment = data.responseData.translatedText;
                        rev.isTranslated = true;
                    }
                } catch (e) {
                    console.error("Translation failed:", e);
                } finally {
                    renderReviews();
                }
            });

            reviewsList.appendChild(card);
        });

        if (toggleReviewsBtn) {
            if (approvedReviews.length > MAX_VISIBLE_REVIEWS) {
                toggleReviewsBtn.style.display = "inline-block";
                toggleReviewsBtn.textContent = currentLang === "ar"
                    ? (showAllReviews ? "عرض أقل" : `عرض كل الآراء (${approvedReviews.length})`)
                    : (showAllReviews ? "Show Less" : `Show All Reviews (${approvedReviews.length})`);
            } else {
                toggleReviewsBtn.style.display = "none";
            }
        }
     }
     
         // تصفية القائمة لاستبعاد عنصر التهيئة والتأكد من وجود تعليق حقيقي
    function getRealReviewsOnly(list) {
        if (!Array.isArray(list)) return [];
        return list.filter(item => item && !item.init && item.name && item.comment);
    }

            // 1. جلب التعليقات من السلة العامة (بدون ترويسات لمنع حظر المتصفح على الموبايل واللابتوب)
    async function loadSharedReviews() {
        try {
            const res = await fetch(`${JSONBIN_URL}/latest?meta=false&_=${Date.now()}`);
            const data = await res.json();

            if (Array.isArray(data)) {
                allReviews = getRealReviewsOnly(data);
                renderReviews();
                return;
            } else {
                console.warn("JSONBin response:", data);
            }
        } catch (err) {
            console.error("Error loading cloud reviews:", err);
        }

        allReviews = [];
        renderReviews();
    }

    loadSharedReviews();

    if (toggleReviewsBtn) {
        toggleReviewsBtn.addEventListener("click", function () {
            showAllReviews = !showAllReviews;
            renderReviews();
        });
    }

    // 2. إرسال تعليق جديد وحفظه في السلة العامة ليظهر على الموبايل واللابتوب فوراً
    if (feedbackForm) {
        feedbackForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const enteredName = document.getElementById("fbName").value;
            const enteredId = document.getElementById("fbNationalId").value;
            const rating = parseInt(document.getElementById("fbRating").value);
            const comment = document.getElementById("fbComment").value.trim();

            const isMember = findGymMember(enteredName, enteredId);

            if (!isMember) {
                alert(currentLang === "ar"
                    ? "❌ عذراً: النشر متاح لمشتركي نادي فيوجن جيم المسجلين فقط. تأكد من الاسم والرقم الوطني."
                    : "❌ Access Denied: Only registered Fusion Gym members can post feedback.");
                return;
            }

            const submitBtn = feedbackForm.querySelector("button[type='submit']");
            const originalBtnText = submitBtn ? submitBtn.textContent : "";
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = currentLang === "ar" ? "جاري النشر..." : "Posting...";
            }

            try {
                // جلب أحدث قائمة من السلة العامة
                const latestRes = await fetch(`${JSONBIN_URL}/latest?meta=false&_=${Date.now()}`);
                const latestData = await latestRes.json();
                const currentRealReviews = getRealReviewsOnly(latestData);

                const newReview = {
                    name: (currentLang === "ar" && isMember.nameAr) ? isMember.nameAr : isMember.name,
                    rating: rating,
                    comment: comment,
                    status: "pending"
                };

                currentRealReviews.unshift(newReview);

                // تحديث السلة العامة بالتعليق الجديد
                const updateRes = await fetch(JSONBIN_URL, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Access-Key": JSONBIN_API_KEY
                    },
                    body: JSON.stringify(currentRealReviews)
                });

                if (updateRes.ok) {
                    allReviews = currentRealReviews;
                    renderReviews();
                    feedbackForm.reset();
                    alert(currentLang === "ar"
                        ? "✅ شكراً لك! تقييمك بانتظار موافقة الإدارة."
                        : "✅ Thank you! Your review is pending approval.");
                } else {
                    const errText = await updateRes.text();
                    alert("خطأ من الخادم: " + errText);
                }
            } catch (err) {
                console.error("Post review error:", err);
                alert(currentLang === "ar"
                    ? "⚠️ تعذّر الاتصال بالسحابة: " + err.message
                    : "⚠️ Network error: " + err.message);
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
            }
        });
    }

        // إعادة لون أزرار القائمة للونها الأصلي فور الانتهاء من الضغط عليها
    document.querySelectorAll("#mainNav a").forEach(link => {
        link.addEventListener("click", function () {
            this.blur();
        });
    });

        // إزالة التركيز عن الأزرار فور رفع الإصبع على الموبايل
    document.querySelectorAll("a, button").forEach(el => {
        el.addEventListener("touchend", function () {
            this.blur();
        }, { passive: true });
    });

    
    // ======================================================================
    // 7. نظام الترجمة الشاملة للعربية (يستثني اسم النادي في الرأس فقط)
    // ======================================================================
    const langToggleBtn = document.getElementById("langToggleBtn");

        const arDictionary = {
        // القائمة العلوية
        "Home": "الرئيسية",
        "My Subscription": "اشتراكي",
        "Membership prices": "أسعار الاشتراكات",
        "Side Classes": "الكلاسات الجانبية",
        "Our Trainers": "المدربون",
        "Club Photos": "صور النادي",
        "Feedback": "آراء المشتركين",
        "Contact & Location": "التواصل والموقع",

        // قسم الترحيب
        "WELCOME TO FUSION GYM - DAMASCUS": "أهلاً بكم في نادي فيوجن جيم - دمشق",
        "Build your strongest self with world-class equipment, certified trainers, and high-energy group classes.": "ابنِ نسختك الأقوى مع أحدث الأجهزة الرياضية، مدربين معتمدين، وكلاسات جماعية عالية الطاقة.",
        "View Membership Plans": "عرض باقات الاشتراك",
        "Check My Subscription Status": "فحص حالة اشتراكي",

        // فحص الاشتراك والجدول (الصورة 1)
        "Member Subscription Status": "حالة اشتراك العضو",
        "Enter your Full Name and National ID to check your active subscription record:": "أدخل الاسم الكامل والرقم الوطني للتحقق من سجل اشتراكك:",
        "Member Name:": "اسم المشترك:",
        "National ID:": "الرقم الوطني:",
        "Check Status": "فحص الحالة",
        "Search Subscription": "بحث عن الاشتراك",
        "SEARCH SUBSCRIPTION": "بحث عن الاشتراك",
        "Name": "الاسم",
        "Start": "البداية",
        "START": "البداية",
        "End": "النهاية",
        "Period": "المدة",
        "Plan": "الخطة",
        "Days": "الأيام",
        "Days Left": "المتبقي",
        "Status": "الحالة",

        // باقات الاشتراك (الصورة 2)
        "Membership Plans": "باقات الاشتراك",
        "Monthly subscription rates for Men & Women:": "أسعار الاشتراكات الشهرية للرجال والنساء:",
        "Men's Plan": "اشتراك الرجال",
        "Women's Plan": "اشتراك النساء",
        "350k SYP": "٣٥٠ ألف ل.س",
        "250k SYP": "٢٥٠ ألف ل.س",
        "/ Month": "/ شهرياً",
        "✓ Gym (without classes) & Cardio": "✓ صالة حديد (بدون كلاسات) وكارديو",
        "✓ Workout Program": "✓ برنامج تدريبي مخصص",
        "✓ Lockers & Showers": "✓ خزائن وحمامات",
        "Inquire Now": "استفسر الآن",

        // الكلاسات الجانبية (الصورة 3)
        "Specialized group classes available at Fusion Gym:": "كلاسات جماعية متخصصة متوفرة في نادي فيوجن جيم:",
        "1. Kickboxing": "١. كيك بوكسينغ",
        "High-intensity combat fitness combining kicks, punches, and cardio endurance.": "لياقة قتالية عالية الكثافة تجمع بين الركلات، اللكمات، وتحمل الكارديو.",
        "2. Zumba": "٢. زومبا",
        "Energetic dance fitness sessions designed to burn calories and boost stamina.": "جلسات لياقة راقصة مفعمة بالطاقة مصممة لحرق السعرات الحرارية وزيادة القدرة على التحمل.",
        "3. Boxing": "٣. ملاكمة",
        "Learn authentic boxing footwork, speed, power, and upper-body conditioning.": "تعلّم حركات القدمين الأصيلة في الملاكمة، السرعة، القوة، وتقوية الجزء العلوي من الجسم.",
        "4. Eastern Dancing": "٤. رقص شرقي",
        "Rhythmic movement sessions focused on body flexibility, core strength, and grace.": "جلسات حركة إيقاعية تركز على مرونة الجسم، قوة عضلات الجذع، والرشاقة.",
        "Schedule:": "المواعيد:",
        "Saturday, Monday, Wednesday at 6:00 PM": "السبت، الإثنين، الأربعاء الساعة ٦:٠٠ مساءً",
        "Sunday, Tuesday, Thursday at 5:00 PM": "الأحد، الثلاثاء، الخميس الساعة ٥:٠٠ مساءً",
        "Saturday, Monday, Wednesday at 8:00 PM": "السبت، الإثنين، الأربعاء الساعة ٨:٠٠ مساءً",
        "Sunday, Tuesday at 4:00 PM": "الأحد، الثلاثاء الساعة ٤:٠٠ مساءً",

        // المدربون (الصورة 4)
        "Meet the certified coaches at Fusion Gym:": "تعرّف على المدربين المعتمدين في نادي فيوجن جيم:",
        "Coach Naseem Shaaboun": "الكابتن نسيم شعبون",
        "Coach Sela Belly": "الكابتن سيلا بيلي",
        "Coach Ammar Al Zahabi": "الكابتن عمار الذهبي",
        "Coach Ali Zahra": "الكابتن علي زهرة",
        "Specialty:": "التخصص:",
        "Experience:": "الخبرة:",
        "Bodybuilding & Sports Nutrition": "كمال الأجسام والتغذية الرياضية",
        "Zumba, Eastern Dancing & Women's Fitness": "زومبا، رقص شرقي، ولياقة بدنية للسيدات",
        "Boxing & Kickboxing": "ملاكمة وكيك بوكسينغ",
        "Boxing": "ملاكمة",
        "8 Years": "٨ سنوات",
        "6 Years": "٦ سنوات",
        "10 Years": "١٠ سنوات",
        "7 Years": "٧ سنوات",

        // معرض الصور (الصورة 5)
        "Take a tour inside Fusion Gym's training floors and equipment (Swipe or use arrows):": "ألقِ جولة داخل صالات وأجهزة نادي فيوجن جيم (اسحب أو استخدم الأسهم):",
        "Strength & Cable Machines": "أجهزة القوة والكابل",
        "Main Gym Floor": "الصالة الرئيسية للأجهزة",
        "Abs & Core Training Area": "قسم تمارين البطن واللياقة",
        "Free Weights & Dumbbells": "قسم الأوزان الحرة والدامبلز",

        // قسم التقييمات وخيارات النجوم (الصورة 6)
        "Member Reviews & Feedback": "آراء وتقييمات المشتركين",
        "Only registered Fusion Gym members can submit a review using their Name and National ID:": "يُسمح فقط لمشتركي نادي فيوجن جيم المسجلين بإضافة تقييم باستخدام الاسم والرقم الوطني:",
        "Your Rating:": "تقييمك:",
        "Your Feedback:": "رأيك وتجربتك:",
        "Verify & Post Review": "تحقق وانشر التقييم",
        "⭐⭐⭐⭐⭐ (5/5 - Excellent)": "⭐⭐⭐⭐⭐ (٥/٥ - ممتاز)",
        "⭐⭐⭐⭐ (4/5 - Very Good)": "⭐⭐⭐⭐ (٤/٥ - جيد جداً)",
        "⭐⭐⭐ (3/5 - Good)": "⭐⭐⭐ (٣/٥ - جيد)",
        "⭐⭐ (2/5 - Fair)": "⭐⭐ (٢/٥ - مقبول)",
        "⭐ (1/5 - Needs Improvement)": "⭐ (١/٥ - يحتاج تحسين)",

        // التذييل والتواصل (الصورة 7)
        "Address:": "العنوان:",
        "Al Qassaa, Damascus, Syria": "القصاع، دمشق، سوريا",
        "Phone:": "الهاتف الأرضي:",
        "Mobile:": "موبايل:",
        "Mobile / WhatsApp:": "موبايل / واتساب:",
        "Email:": "البريد الإلكتروني:",
        "📍 Open Location on Google Maps": "📍 فتح الموقع على خرائط جوجل",
        "© 2026 Fusion Gym Damascus. All rights reserved.": "© ٢٠٢٦ نادي فيوجن جيم دمشق. جميع الحقوق محفوظة."
    };

    const arPlaceholders = {
        "Enter your Name": "أدخل اسمك الكامل",
        "Enter your full name": "أدخل اسمك الكامل",
        "Enter your registered name": "أدخل اسمك المسجل في النادي",
        "Enter 11-digit National ID": "أدخل الرقم الوطني (١١ خانة)",
        "Enter your National ID": "أدخل الرقم الوطني",
        "Share your experience with Fusion Gym coaches and equipment...": "شاركنا تجربتك مع مدربي وأجهزة نادي فيوجن جيم..."
    };

    const enDictionary = Object.fromEntries(Object.entries(arDictionary).map(([k, v]) => [v, k]));
    const enPlaceholders = Object.fromEntries(Object.entries(arPlaceholders).map(([k, v]) => [v, k]));

    function translatePage(targetLang) {
        const dict = targetLang === "ar" ? arDictionary : enDictionary;
        const phDict = targetLang === "ar" ? arPlaceholders : enPlaceholders;
        const headerBrand = document.querySelector("header h1");

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while ((node = walker.nextNode())) {
            if (headerBrand && headerBrand.contains(node)) continue;

            const trimmed = node.nodeValue.trim();
            if (trimmed && dict[trimmed]) {
                node.nodeValue = node.nodeValue.replace(trimmed, dict[trimmed]);
            }
        }

        document.querySelectorAll("input, textarea").forEach(el => {
            const ph = el.getAttribute("placeholder");
            if (ph && phDict[ph]) {
                el.setAttribute("placeholder", phDict[ph]);
            }
        });

                // ترجمة خيارات قائمة النجوم
        document.querySelectorAll("#fbRating option").forEach(opt => {
            const txt = opt.textContent.trim();
            if (dict[txt]) {
                opt.textContent = dict[txt];
            }
        });

        document.documentElement.setAttribute("dir", targetLang === "ar" ? "rtl" : "ltr");
        document.documentElement.setAttribute("lang", targetLang);
        if (langToggleBtn) {
            langToggleBtn.textContent = targetLang === "ar" ? "EN" : "عربي";
        }

        renderReviews();
        searchMemberSubscription();
    }

    if (langToggleBtn) {
        langToggleBtn.addEventListener("click", function () {
            currentLang = currentLang === "en" ? "ar" : "en";
            translatePage(currentLang);
            this.blur();
        });
    }


    // ======================================================================
    // 8. برمجة شريط التقييم المنسدل (لابتوب وموبايل)
    // ======================================================================
    const ratingDropdown = document.getElementById("ratingDropdown");
    const ratingTrigger = document.getElementById("ratingTrigger");
    const ratingSelectedText = document.getElementById("ratingSelectedText");
    const fbRatingInput = document.getElementById("fbRating");
    const ratingOptionItems = document.querySelectorAll("#ratingOptions li");

    if (ratingDropdown && ratingTrigger) {
        // فتح أو إغلاق القائمة عند الضغط على الشريط
        ratingTrigger.addEventListener("click", function (e) {
            e.stopPropagation();
            ratingDropdown.classList.toggle("open");
            this.blur();
        });

        // اختيار التقييم وتحديث القيمة والنص
        ratingOptionItems.forEach(item => {
            item.addEventListener("click", function () {
                fbRatingInput.value = this.getAttribute("data-value");
                ratingSelectedText.textContent = this.textContent.trim();

                ratingOptionItems.forEach(li => li.classList.remove("selected"));
                this.classList.add("selected");

                ratingDropdown.classList.remove("open");
            });
        });

        // إغلاق القائمة تلقائياً عند الضغط في أي مكان خارجها
        document.addEventListener("click", function (e) {
            if (!ratingDropdown.contains(e.target)) {
                ratingDropdown.classList.remove("open");
            }
        });

        // إعادة الشريط للخيار الأول (5 نجوم) عند إرسال النموذج
        if (feedbackForm) {
            feedbackForm.addEventListener("reset", function () {
                setTimeout(() => {
                    const firstOption = ratingOptionItems[0];
                    if (firstOption) {
                        fbRatingInput.value = "5";
                        ratingSelectedText.textContent = firstOption.textContent.trim();
                        ratingOptionItems.forEach(li => li.classList.remove("selected"));
                        firstOption.classList.add("selected");
                    }
                }, 0);
            });
        }
    }

    // ======================================================================
    // تلوين خيار القائمة بالأحمر عند النقر، وإزالته عند النقر في أي مكان بالشاشة
    // ======================================================================
    const navLinks = document.querySelectorAll("#mainNav ul li a");

    navLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            e.stopPropagation(); // منع وصول النقرة للشاشة فوراً
            navLinks.forEach(item => item.classList.remove("nav-selected"));
            this.classList.add("nav-selected");
        });
    });

        // عند النقر في أي مكان آخر على الشاشة يختفي التحديد الأحمر
    document.addEventListener("click", function (e) {
        const clickedNavLink = e.target.closest("#mainNav ul li a");
        const clickedMenuBtn = e.target.closest("header button:not(#langToggleBtn)");

        if (!clickedNavLink && !clickedMenuBtn) {
            navLinks.forEach(item => item.classList.remove("nav-selected"));
        }
    });



        // ==================== [ADDON 1: START - FITNESS CALCULATOR LOGIC] ====================
    const calcBtn = document.getElementById("calculateFitnessBtn");
    if (calcBtn) {
        // 1. برمجة فتح وإغلاق قوائم الحاسبة الثلاث
        const calcDropdowns = document.querySelectorAll(".calc-dropdown");
        calcDropdowns.forEach(drop => {
            const trigger = drop.querySelector(".custom-select-trigger");
            const hiddenInput = drop.querySelector("input[type='hidden']");
            const selectedSpan = drop.querySelector(".selected-text");
            const items = drop.querySelectorAll(".custom-select-options li");

            trigger.addEventListener("click", function (e) {
                e.stopPropagation();
                calcDropdowns.forEach(other => {
                    if (other !== drop) other.classList.remove("open");
                });
                drop.classList.toggle("open");
                this.blur();
            });

            items.forEach(li => {
                li.addEventListener("click", function () {
                    hiddenInput.value = this.getAttribute("data-value");
                    selectedSpan.textContent = this.textContent.trim();
                    items.forEach(el => el.classList.remove("selected"));
                    this.classList.add("selected");
                    drop.classList.remove("open");
                });
            });
        });

        document.addEventListener("click", function (e) {
            if (!e.target.closest(".calc-dropdown")) {
                calcDropdowns.forEach(drop => drop.classList.remove("open"));
            }
        });

        // 2. إضافة ترجمات الحاسبة تلقائياً
        Object.assign(arDictionary, {
            "Fitness & Calories Calculator": "حاسبة اللياقة والسعرات الحرارية",
            "Calculate your Body Mass Index (BMI) and daily calorie needs based on your goal:": "احسب مؤشر كتلة الجسم (BMI) واحتياجك اليومي من السعرات حسب هدفك:",
            "Gender:": "الجنس:",
            "Male": "ذكر",
            "Female": "أنثى",
            "Age (Years):": "العمر (بالسنوات):",
            "Weight (kg):": "الوزن (كغ):",
            "Height (cm):": "الطول (سم):",
            "Activity Level:": "مستوى النشاط:",
            "Sedentary (Little or no exercise)": "خامل (قليل أو بدون تمرين)",
            "Light (1-3 days/week)": "خفيف (١-٣ أيام بالأسبوع)",
            "Moderate (3-5 days/week)": "متوسط (٣-٥ أيام بالأسبوع)",
            "Active (6-7 days/week)": "نشيط جداً (٦-٧ أيام بالأسبوع)",
            "Fitness Goal:": "الهدف الرياضي:",
            "Maintain Weight": "تثبيت الوزن",
            "Fat Loss (Cutting)": "تنشيف وخسارة دهون",
            "Muscle Gain (Bulking)": "تضخيم وبناء عضلات",
            "Calculate Now": "احسب الآن",
            "Your BMI:": "مؤشر كتلة الجسم (BMI):",
            "Daily Calories Target:": "السعرات اليومية المطلوبة:",
            "FAQ": "أسئلة شائعة"
        });
        Object.assign(enDictionary, Object.fromEntries(Object.entries(arDictionary).map(([k, v]) => [v, k])));

        Object.assign(arPlaceholders, {
            "e.g. 25": "مثال: ٢٥",
            "e.g. 75": "مثال: ٧٥",
            "e.g. 178": "مثال: ١٧٨"
        });
        Object.assign(enPlaceholders, Object.fromEntries(Object.entries(arPlaceholders).map(([k, v]) => [v, k])));

          // 3. حساب مؤشر الكتلة والسعرات (مع إخفاء النتيجة السابقة عند تفريغ الخانات)
                // 3. حساب مؤشر الكتلة والسعرات مع تشكل الدائرة والعد من الصفر ثم إظهار النتيجة
        let calcAnimFrame = null;
        calcBtn.addEventListener("click", function () {
            if (calcAnimFrame) cancelAnimationFrame(calcAnimFrame);

            const resultsBox = document.getElementById("calcResultsBox");
            const bmiValEl = document.getElementById("resBmiValue");
            const bmiStatusEl = document.getElementById("resBmiStatus");
            const calValEl = document.getElementById("resCaloriesValue");
            const goalBadgeEl = document.getElementById("resGoalBadge");
            const bmiCircle = document.getElementById("bmiRingCircle");
            const calCircle = document.getElementById("calRingCircle");
            const circumference = 314.16;

            // 1. تصفير وإخفاء كل شيء قبل التحقق
            if (resultsBox) resultsBox.style.display = "none";
            if (bmiCircle) {
                bmiCircle.style.transition = "none";
                bmiCircle.style.strokeDashoffset = circumference;
            }
            if (calCircle) {
                calCircle.style.transition = "none";
                calCircle.style.strokeDashoffset = circumference;
            }
            if (bmiValEl) bmiValEl.textContent = "0";
            if (calValEl) calValEl.textContent = "0";
            if (bmiStatusEl) bmiStatusEl.classList.remove("show");
            if (goalBadgeEl) goalBadgeEl.classList.remove("show");

            const gender = document.getElementById("calcGender").value;
            const age = parseFloat(document.getElementById("calcAge").value);
            const weight = parseFloat(document.getElementById("calcWeight").value);
            const height = parseFloat(document.getElementById("calcHeight").value);
            const activity = parseFloat(document.getElementById("calcActivity").value);
            const goal = document.getElementById("calcGoal").value;

            if (!age || !weight || !height || age <= 0 || weight <= 0 || height <= 0) {
                alert(currentLang === "ar"
                    ? "⚠️ يرجى إدخال العمر والوزن والطول بشكل صحيح."
                    : "⚠️ Please enter valid Age, Weight, and Height.");
                return;
            }

            const heightMeters = height / 100;
            const bmiNum = weight / (heightMeters * heightMeters);
            const bmiTarget = parseFloat(bmiNum.toFixed(1));

            let bmiStatus = "";
            if (bmiNum < 18.5) bmiStatus = currentLang === "ar" ? "نحافة" : "Underweight";
            else if (bmiNum < 25) bmiStatus = currentLang === "ar" ? "وزن مثالي ✅" : "Normal Weight ✅";
            else if (bmiNum < 30) bmiStatus = currentLang === "ar" ? "زيادة وزن" : "Overweight";
            else bmiStatus = currentLang === "ar" ? "سمنة" : "Obese";

            let bmr = (10 * weight) + (6.25 * height) - (5 * age);
            bmr += (gender === "male") ? 5 : -161;
            let tdee = Math.round(bmr * activity);

            let goalText = "";
            if (goal === "cut") {
                tdee -= 450;
                goalText = currentLang === "ar" ? "تنشيف وخسارة دهون" : "Fat Loss";
            } else if (goal === "bulk") {
                tdee += 350;
                goalText = currentLang === "ar" ? "تضخيم وبناء عضلات" : "Muscle Gain";
            } else {
                goalText = currentLang === "ar" ? "تثبيت الوزن" : "Maintenance";
            }

            bmiStatusEl.textContent = bmiStatus;
            document.getElementById("resCaloriesNote").textContent = currentLang === "ar" ? "سعرة / يوم" : "kcal / day";
            if (goalBadgeEl) goalBadgeEl.textContent = goalText;

            resultsBox.style.display = "grid";

            const bmiPercent = Math.min(Math.max((bmiNum - 10) / 30, 0.15), 1);
            const calPercent = Math.min(Math.max((tdee - 1000) / 3000, 0.2), 1);
            const duration = 1100; // مدة تشكل الدائرة والعد (1.1 ثانية)
            const startTime = performance.now();

            // 2. تحريك الدائرة والأرقام من الصفر بالتزامن
            function animateRings(now) {
                const elapsed = now - startTime;
                const rawProgress = Math.min(elapsed / duration, 1);
                // منحنى حركة ناعم يبدأ سريعاً ويتباطأ عند النهاية
                const ease = 1 - Math.pow(1 - rawProgress, 3);

                if (bmiCircle) {
                    bmiCircle.style.strokeDashoffset = circumference * (1 - bmiPercent * ease);
                }
                if (calCircle) {
                    calCircle.style.strokeDashoffset = circumference * (1 - calPercent * ease);
                }
                if (bmiValEl) {
                    bmiValEl.textContent = (bmiTarget * ease).toFixed(1);
                }
                if (calValEl) {
                    calValEl.textContent = Math.round(tdee * ease);
                }

                if (rawProgress < 1) {
                    calcAnimFrame = requestAnimationFrame(animateRings);
                } else {
                    // 3. في النهاية تماماً: تثبيت الأرقام وإظهار التصنيف النهائي بنعومة
                    if (bmiValEl) bmiValEl.textContent = bmiTarget.toFixed(1);
                    if (calValEl) calValEl.textContent = tdee;
                    if (bmiStatusEl) bmiStatusEl.classList.add("show");
                    if (goalBadgeEl) goalBadgeEl.classList.add("show");
                }
            }

            calcAnimFrame = requestAnimationFrame(animateRings);
        });
    }
    // ==================== [ADDON 1: END - FITNESS CALCULATOR LOGIC] ====================

    // ======================================================================
    // برمجة أسهم سلايدر الباقات + ترجمة الباقات الست والحسومات
    // ======================================================================
    const plansTrack = document.getElementById("plansTrack");
    const plansPrevBtn = document.getElementById("plansPrevBtn");
    const plansNextBtn = document.getElementById("plansNextBtn");

    if (plansTrack && plansPrevBtn && plansNextBtn) {
        plansNextBtn.addEventListener("click", () => {
            const direction = document.documentElement.dir === "rtl" ? -1 : 1;
            const slideWidth = plansTrack.querySelector(".plan-slide").offsetWidth + 20;
            plansTrack.scrollBy({ left: direction * slideWidth, behavior: "smooth" });
        });

        plansPrevBtn.addEventListener("click", () => {
            const direction = document.documentElement.dir === "rtl" ? 1 : -1;
            const slideWidth = plansTrack.querySelector(".plan-slide").offsetWidth + 20;
            plansTrack.scrollBy({ left: direction * slideWidth, behavior: "smooth" });
        });
    }

        // ترجمات الباقات الست والحسومات والأسعار والمدد
    Object.assign(arDictionary, {
        "Flexible subscription plans for Men & Women with special discounts on 3 & 6 months:": "خطط اشتراك مرنة للرجال والنساء مع حسومات خاصة على باقات ٣ و ٦ أشهر :",
        "Men's Plan (1 Month)": "باقة الرجال (شهر واحد)",
        "Women's Plan (1 Month)": "باقة النساء (شهر واحد)",
        "Men's Plan (3 Months)": "باقة الرجال (٣ أشهر)",
        "Women's Plan (3 Months)": "باقة النساء (٣ أشهر)",
        "Men's Plan (6 Months)": "باقة الرجال (٦ أشهر)",
        "Women's Plan (6 Months)": "باقة النساء (٦ أشهر)",
        "892k SYP": "٨٩٢ ألف ل.س",
        "637k SYP": "٦٣٧ ألف ل.س",
        "1,680k SYP": "١,٦٨٠ ألف ل.س",
        "1,200k SYP": "١,٢٠٠ ألف ل.س",
        "/ 3 Months": "/ ٣ أشهر",
        "/ 6 Months": "/ ٦ أشهر",
        "15% OFF": "حسم ١٥٪",
        "20% OFF": "حسم ٢٠٪",
        "Instead of 1,050k SYP": "بدلاً من ١,٠٥٠ ألف ل.س",
        "Instead of 750k SYP": "بدلاً من ٧٥٠ ألف ل.س",
        "Instead of 2,100k SYP": "بدلاً من ٢,١٠٠ ألف ل.س",
        "Instead of 1,500k SYP": "بدلاً من ١,٥٠٠ ألف ل.س"
    });
    Object.assign(enDictionary, Object.fromEntries(Object.entries(arDictionary).map(([k, v]) => [v, k])));
 });