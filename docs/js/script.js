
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
    // 5. LOAD PROJECTS FROM MYSQL DATABASE
    // ========================================

    const projectsContainer = document.getElementById(
        "projectsContainer"
    );

    if (projectsContainer) {

        function escapeHTML(value) {

            return String(value ?? "").replace(/[&<>"']/g, function (char) {

                const entities = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                };

                return entities[char];
            });
        }


        function getSafeUrl(value) {

            try {

                const url = new URL(value);

                if (
                    url.protocol === "http:" ||
                    url.protocol === "https:"
                ) {
                    return escapeHTML(url.href);
                }

                return "";

            } catch (error) {

                return "";
            }
        }


        async function loadProjects() {

            try {

                const response = await fetch("/api/projects");

                if (!response.ok) {
                    throw new Error("Unable to fetch projects.");
                }

                const result = await response.json();

                if (!result.success || !result.projects.length) {

                    projectsContainer.innerHTML = `
                        <div class="col-12 text-center">
                            <p>No projects available.</p>
                        </div>
                    `;

                    return;
                }

                projectsContainer.innerHTML = result.projects.map(
                    function (project) {

                        const technologies = (
                            project.technologies || ""
                        )
                            .split(",")
                            .map(function (tech) {

                                return `
                                    <span class="project-tech">
                                        ${escapeHTML(tech.trim())}
                                    </span>
                                `;

                            })
                            .join("");

                        const image = project.image
                            ? escapeHTML(project.image)
                            : "images/project-placeholder.jpg";

                        const websiteUrl = getSafeUrl(project.live_url);

                        const liveLink = websiteUrl
                            ? `
                                <a href="${websiteUrl}"
                                   class="project-visit-btn"
                                   target="_blank"
                                   rel="noopener noreferrer">

                                    Visit Website

                                    <i class="fas fa-external-link-alt"></i>

                                </a>
                            `
                            : `
                                <span class="project-coming-soon">
                                    Website Coming Soon
                                </span>
                            `;

                        return `
                            <div class="col-md-6 col-lg-4">

                                <div class="project-card">

                                    <div class="project-image">

                                        <img
                                            src="${image}"
                                            alt="${escapeHTML(project.title)}"
                                            loading="lazy"
                                        >

                                    </div>

                                    <div class="project-info">

                                        <span>
                                            ${project.is_featured
                                                ? "Featured Project"
                                                : "Web Project"}
                                        </span>

                                        <h4>
                                            ${escapeHTML(project.title)}
                                        </h4>

                                        <p>
                                            ${escapeHTML(project.description)}
                                        </p>

                                        <div class="project-technologies">
                                            ${technologies}
                                        </div>

                                        <div class="project-links">
                                            ${liveLink}
                                        </div>

                                    </div>

                                </div>

                            </div>
                        `;

                    }
                ).join("");

            } catch (error) {

                console.error(
                    "Projects Loading Error:",
                    error.message
                );

                projectsContainer.innerHTML = `
                    <div class="col-12 text-center">
                        <p>
                            Unable to load projects.
                            Please try again later.
                        </p>
                    </div>
                `;
            }
        }

        loadProjects();
    }

});