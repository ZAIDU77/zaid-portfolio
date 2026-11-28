
document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // 1. DARK / LIGHT THEME TOGGLE
    // ========================================

    const themeToggle = document.getElementById("themeToggle");

    const themeIcon = themeToggle
        ? themeToggle.querySelector("i")
        : null;

    const savedTheme = localStorage.getItem("portfolioTheme");

    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
    }

    function updateThemeIcon() {
        if (!themeIcon) return;

        if (document.body.classList.contains("light-theme")) {
            themeIcon.classList.remove("fa-moon");
            themeIcon.classList.add("fa-sun");
        } else {
            themeIcon.classList.remove("fa-sun");
            themeIcon.classList.add("fa-moon");
        }
    }

    updateThemeIcon();

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {

            document.body.classList.toggle("light-theme");

            const currentTheme =
                document.body.classList.contains("light-theme")
                    ? "light"
                    : "dark";

            localStorage.setItem("portfolioTheme", currentTheme);

            updateThemeIcon();
        });
    }


    // ========================================
    // 2. ACTIVE NAVBAR LINK
    // ========================================

    const navLinks = document.querySelectorAll(
        ".navbar-nav .nav-link"
    );

    navLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.forEach(function (navLink) {
                navLink.classList.remove("active");
            });

            link.classList.add("active");
        });
    });

    const sections = document.querySelectorAll("section[id]");

    function updateActiveNav() {

        let currentSection = "";

        sections.forEach(function (section) {

            const sectionTop = section.offsetTop - 150;
            const sectionBottom = sectionTop + section.offsetHeight;

            if (
                window.scrollY >= sectionTop &&
                window.scrollY < sectionBottom
            ) {
                currentSection = section.getAttribute("id");
            }
        });

        navLinks.forEach(function (link) {

            link.classList.remove("active");

            if (
                link.getAttribute("href") === "#" + currentSection
            ) {
                link.classList.add("active");
            }
        });
    }

    window.addEventListener("scroll", updateActiveNav);


    // ========================================
    // 3. CONTACT FORM
    // ========================================

    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");

    if (contactForm) {

        contactForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const submitButton = contactForm.querySelector(
                'button[type="submit"]'
            );

            const formData = {

                name: contactForm.querySelector('[name="name"]')?.value.trim(),

                email: contactForm.querySelector('[name="email"]')?.value.trim(),

                subject: contactForm.querySelector('[name="subject"]')?.value.trim(),

                message: contactForm.querySelector('[name="message"]')?.value.trim()

            };

            if (!formData.name || !formData.email || !formData.message) {

                if (formStatus) {
                    formStatus.textContent =
                        "Please fill in all required fields.";
                }

                return;
            }

            try {

                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = "Sending...";
                }

                if (formStatus) {
                    formStatus.textContent = "";
                }

                const response = await fetch("/api/contact", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(formData)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Message could not be sent."
                    );
                }

                if (formStatus) {
                    formStatus.textContent =
                        "Message sent successfully!";
                }

                contactForm.reset();

            } catch (error) {

                if (formStatus) {
                    formStatus.textContent =
                        "Message could not be sent. Please try again later.";
                }

                console.error("Contact Form Error:", error.message);

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Send Message";
                }
            }
        });
    }


    // ========================================
    // 4. CURRENT YEAR IN FOOTER
    // ========================================

    const yearElements = document.querySelectorAll(
        "#currentYear, #footerYear"
    );

    yearElements.forEach(function (element) {
        element.textContent = new Date().getFullYear();
    });


    // ========================================
    // 5. DISPLAY RENTINSTEAD PROJECT
    // ========================================

    const projectsContainer = document.getElementById(
        "projectsContainer"
    );

    if (projectsContainer) {

        projectsContainer.innerHTML = `

            <div class="col-lg-4 col-md-6">

                <div class="project-card h-100">

                    <div class="project-image">

                        <div class="project-logo">

                            <h2>
                                Rent<span>Instead</span>
                            </h2>

                            <p>
                                Access Instead of Ownership
                            </p>

                        </div>

                    </div>

                    <div class="project-content">

                        <h3>RentInstead</h3>

                        <p>
                            A student rental marketplace where students
                            can rent books, laptops, cameras and bicycles
                            instead of buying them.
                        </p>

                        <div class="project-tech">

                            <span>HTML</span>
                            <span>CSS</span>
                            <span>JavaScript</span>
                            <span>Java</span>
                            <span>MySQL</span>

                        </div>

                        <div class="project-links">

                            <a
                                href="https://github.com/ZAIDU77"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                GitHub
                            </a>

                        </div>

                    </div>

                </div>

            </div>

        `;
    }

});
