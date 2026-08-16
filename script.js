/* RESTAURANTE SHEKHYNAH
   Desenvolvido por: Makker Digital Solutions
   Autor: Janderson Cordeiro */

/* CONFIGURAÇÕES GLOBAIS */

const CONFIG = Object.freeze({

    HERO_SLIDER_INTERVAL: 7000,

    REVEAL_THRESHOLD: 0.15,

    COUNTER_DURATION: 2000,

    HEADER_SCROLL_OFFSET: 80,

    PARALLAX_STRENGTH: 20,

    BACK_TO_TOP_OFFSET: 500,

    ENABLE_PARALLAX: true,

    ENABLE_CURSOR: true,

    ENABLE_LOADING: true,

    ENABLE_REVEAL: true,

    ENABLE_COUNTER: true

});

/* CACHE DO DOM */

const DOM = {

    body: document.body,

    html: document.documentElement,

    loader: document.querySelector("#loader"),

    header: document.querySelector("#header"),

    navbar: document.querySelector(".navbar"),

    menu: document.querySelector(".nav-menu"),

    mobileMenu: document.querySelector(".mobile-menu"),

    menuToggle: document.querySelector(".menu-toggle"),

    menuOverlay: document.querySelector(".menu-overlay"),

    themeButton: document.querySelector("#theme-toggle"),

    hero: document.querySelector(".hero"),

    heroSlides: document.querySelectorAll(".hero-slide"),

    counters: document.querySelectorAll(".counter"),

    gallery: document.querySelector(".gallery"),

    galleryItems: document.querySelectorAll(".gallery-item"),

    testimonials: document.querySelector(".testimonial-slider"),

    backToTop: document.querySelector("#back-to-top"),

    lightbox: document.querySelector(".lightbox"),

    lightboxImage: document.querySelector(".lightbox img"),

    lightboxCaption: document.querySelector(".lightbox-caption"),

    lightboxCounter: document.querySelector(".lightbox-counter")

};

/* UTILITÁRIOS */

const Utils = {

    /**
     * Retorna um elemento.
     */

    $(selector, scope = document) {

        return scope.querySelector(selector);

    },

    /**
     * Retorna vários elementos.
     */

    $$(selector, scope = document) {

        return [...scope.querySelectorAll(selector)];

    },

    /**
     * Debounce
     */

    debounce(callback, delay = 200) {

        let timeout;

        return (...args) => {

            clearTimeout(timeout);

            timeout = setTimeout(() => callback(...args), delay);

        };

    },

    /**
     * Throttle
     */

    throttle(callback, limit = 100) {

        let waiting = false;

        return (...args) => {

            if (waiting) return;

            callback(...args);

            waiting = true;

            setTimeout(() => waiting = false, limit);

        };

    },

    /**
     * Clamp
     */

    clamp(value, min, max) {

        return Math.min(Math.max(value, min), max);

    },

    /**
     * Número aleatório
     */

    random(min, max) {

        return Math.floor(Math.random() * (max - min + 1)) + min;

    },

    /**
     * Detecta dispositivo móvel.
     */

    isMobile() {

        return window.matchMedia("(max-width:768px)").matches;

    },

    /**
     * Scroll suave.
     */

    scrollTo(target) {

        document.querySelector(target)?.scrollIntoView({

            behavior: "smooth"

        });

    }

};

/* ESTADO DA APLICAÇÃO */

const State = {

    currentSlide: 0,

    darkMode: false,

    menuOpen: false,

    lightboxOpen: false,

    pageLoaded: false

};

/* CLASSE BASE */

class Module {

    init() {}

}

/* APP */

const App = {

    modules: {},

    register(name, module) {

        this.modules[name] = module;

    },

    init() {

        Object.entries(this.modules)

            .forEach(([name, module]) => {

                if (typeof module.init !== "function") return;

                try {

                    module.init();

                } catch (error) {

                    // Um módulo com problema não deve derrubar os demais.
                    console.error(`Falha ao iniciar o módulo "${name}":`, error);

                }

            });

        console.log("Restaurante Shekynah iniciado.");

    }

};

/* LOADING MODULE */

class LoadingModule extends Module {

    init() {

        if (!CONFIG.ENABLE_LOADING || !DOM.loader) return;

        window.addEventListener(

            "load",

            () => this.hide()

        );

    }

    hide() {

        if (!DOM.loader) return;

        DOM.loader.classList.add("hidden");

        setTimeout(() => {

            DOM.loader.remove();

            State.pageLoaded = true;

        }, 700);

    }

}

/* NAVBAR MODULE */

class NavbarModule extends Module {

    init() {

        if (!DOM.header) return;

        this.onScroll();

        window.addEventListener(

            "scroll",

            Utils.throttle(

                () => this.onScroll(),

                15

            ),

            { passive:true }

        );

    }

    onScroll() {

        if (!DOM.header) return;

        const active =

            window.scrollY >

            CONFIG.HEADER_SCROLL_OFFSET;

        DOM.header.classList.toggle(

            "scrolled",

            active

        );

    }

}

/* MOBILE MENU */

class MenuModule extends Module {

    init() {

        if (

            !DOM.menuToggle ||

            !DOM.mobileMenu

        ) return;

        DOM.menuToggle.addEventListener(

            "click",

            () => this.toggle()

        );

        DOM.menuOverlay?.addEventListener(

            "click",

            () => this.close()

        );

        // Fecha o menu ao clicar em qualquer link dele.

        Utils.$$("a", DOM.mobileMenu).forEach(link => {

            link.addEventListener(

                "click",

                () => this.close()

            );

        });

        document.addEventListener(

            "keydown",

            event => {

                if (

                    event.key === "Escape"

                ){

                    this.close();

                }

            }

        );

    }

    toggle(){

        State.menuOpen

            ? this.close()

            : this.open();

    }

    open(){

        DOM.mobileMenu.classList.add(

            "active"

        );

        DOM.menuOverlay?.classList.add(

            "active"

        );

        DOM.body.classList.add(

            "menu-open"

        );

        State.menuOpen = true;

    }

    close(){

        DOM.mobileMenu.classList.remove(

            "active"

        );

        DOM.menuOverlay?.classList.remove(

            "active"

        );

        DOM.body.classList.remove(

            "menu-open"

        );

        State.menuOpen = false;

    }

}

/* THEME MODULE */

class ThemeModule extends Module {

    #storageKey = "shekynah-theme";

    init() {

        if (!DOM.themeButton) return;

        this.load();

        DOM.themeButton.addEventListener(

            "click",

            () => this.toggle()

        );

    }

    load() {

        let savedTheme = null;

        try {

            savedTheme = localStorage.getItem(this.#storageKey);

        } catch (error) {

            // localStorage pode estar indisponível (modo privado, etc...)

        }

        if (savedTheme === "dark") {

            this.apply("dark");

            return;

        }

        if (savedTheme === "light") {

            this.apply("light");

            return;

        }

        const prefersDark = window.matchMedia(

            "(prefers-color-scheme: dark)"

        ).matches;

        this.apply(prefersDark ? "dark" : "light");

    }

    save(theme) {

        try {

            localStorage.setItem(

                this.#storageKey,

                theme

            );

        } catch (error) {

            // Ignora se localStorage não estiver disponível.

        }

    }

    toggle() {

        const current =

            DOM.body.dataset.theme === "dark"

                ? "light"

                : "dark";

        this.apply(current);

        this.save(current);

    }

    apply(theme) {

        DOM.body.dataset.theme = theme;

        State.darkMode = theme === "dark";

        this.updateButton(theme);

    }

    updateButton(theme) {

        DOM.themeButton.innerHTML =

            theme === "dark"

                ? '<i class="fa-solid fa-sun"></i>'

                : '<i class="fa-solid fa-moon"></i>';

    }

}

/* HERO SLIDER */

class HeroSliderModule extends Module {

    #timer = null;

    init() {

        if (!DOM.hero || !DOM.heroSlides.length) return;

        this.start();

        DOM.hero.addEventListener(

            "mouseenter",

            () => this.stop()

        );

        DOM.hero.addEventListener(

            "mouseleave",

            () => this.start()

        );

    }

    start() {

        this.stop();

        this.#timer = setInterval(

            () => this.next(),

            CONFIG.HERO_SLIDER_INTERVAL

        );

    }

    stop() {

        clearInterval(this.#timer);

    }

    next() {

        DOM.heroSlides[State.currentSlide]

            .classList.remove("active");

        State.currentSlide++;

        if (State.currentSlide >= DOM.heroSlides.length) {

            State.currentSlide = 0;

        }

        DOM.heroSlides[State.currentSlide]

            .classList.add("active");

    }

}

/* REVEAL MODULE */

class RevealModule extends Module {

    #observer;

    init(){

        if(!CONFIG.ENABLE_REVEAL){

            return;

        }

        const elements =

            document.querySelectorAll("[data-reveal]");

        if(!elements.length){

            return;

        }

        this.#observer =

            new IntersectionObserver(

                entries=>{

                    entries.forEach(entry=>{

                        if(!entry.isIntersecting){

                            return;

                        }

                        entry.target.classList.add(

                            "reveal-visible"

                        );

                        this.#observer.unobserve(

                            entry.target

                        );

                    });

                },

                {

                    threshold:

                        CONFIG.REVEAL_THRESHOLD

                }

            );

        elements.forEach(element=>{

            this.#observer.observe(element);

        });

    }

}

/* BACK TO TOP MODULE */

class BackToTopModule extends Module{

    init(){

        if(!DOM.backToTop) return;

        this.onScroll();

        window.addEventListener(

            "scroll",

            Utils.throttle(

                ()=>this.onScroll(),

                30

            ),

            {

                passive:true

            }

        );

        DOM.backToTop.addEventListener(

            "click",

            ()=>{

                window.scrollTo({

                    top:0,

                    behavior:"smooth"

                });

            }

        );

    }

    onScroll(){

        DOM.backToTop.classList.toggle(

            "show",

            window.scrollY > CONFIG.BACK_TO_TOP_OFFSET

        );

    }

}

/* PARALLAX MODULE */

class ParallaxModule extends Module{

    init(){

        if(!CONFIG.ENABLE_PARALLAX){

            return;

        }

        if(!DOM.hero){

            return;

        }

        window.addEventListener(

            "scroll",

            Utils.throttle(

                ()=>this.update(),

                16

            ),

            {

                passive:true

            }

        );

    }

    update(){

        const offset =

            window.scrollY *

            0.20;

        DOM.hero.style.transform =

            `translateY(${offset}px)`;

    }

}

/* COUNTER MODULE */

class CounterModule extends Module {

    #observer;

    init() {

        if (!CONFIG.ENABLE_COUNTER) return;

        if (!DOM.counters.length) return;

        this.#observer = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) {

                        return;

                    }

                    this.animate(entry.target);

                    this.#observer.unobserve(entry.target);

                });

            },

            {

                threshold: .45

            }

        );

        DOM.counters.forEach(counter => {

            this.#observer.observe(counter);

        });

    }

    animate(element) {

        const target = Number(

            element.dataset.target

        );

        const decimals = Number(

            element.dataset.decimals || 0

        );

        const suffix =

            element.dataset.suffix || "";

        const start = performance.now();

        const duration = CONFIG.COUNTER_DURATION;

        const step = currentTime => {

            const progress = Math.min(

                (currentTime - start) / duration,

                1

            );

            const value = target * progress;

            element.textContent =

                value.toFixed(decimals) + suffix;

            if (progress < 1) {

                requestAnimationFrame(step);

            }

        };

        requestAnimationFrame(step);

    }

}

/* RESTAURANT STATUS MODULE */

class StatusModule extends Module {

    init() {

        this.container = document.querySelector("#restaurant-status");

        if (!this.container) return;

        this.update();

        setInterval(

            () => this.update(),

            60000

        );

    }

    update() {

        const container = this.container;

        if (!container) return;

        const text =

            container.querySelector(

                ".status-text"

            );

        if (!text) return;

        const day = new Date().getDay();

        const hour =

            new Date().getHours();

        const minute =

            new Date().getMinutes();

        const current =

            hour * 60 + minute;

        const open = 11 * 60;

        const close = 14 * 60;

        const isWorkingDay =

            day >= 1 && day <= 6;

        const isOpen =

            isWorkingDay &&

            current >= open &&

            current < close;

        container.classList.remove(

            "status-open",

            "status-closed"

        );

        if (isOpen) {

            container.classList.add(

                "status-open"

            );

            text.textContent =

                "Aberto";

        } else {

            container.classList.add(

                "status-closed"

            );

            text.textContent =

                "Fechado";

        }

    }

}

/* LIGHTBOX MODULE */

class LightboxModule extends Module{

    current = 0;

    init(){

        if (

            !DOM.lightbox ||

            !DOM.galleryItems.length

        ) return;

        this.closeButton = DOM.lightbox.querySelector(".lightbox-close");
        this.prevButton = DOM.lightbox.querySelector(".lightbox-prev");
        this.nextButton = DOM.lightbox.querySelector(".lightbox-next");

        DOM.galleryItems.forEach((item, index)=>{

            item.addEventListener(

                "click",

                ()=>{

                    const dataIndex = Number(item.dataset.index);

                    this.open(

                        Number.isNaN(dataIndex) ? index : dataIndex

                    );

                }

            );

        });

        this.closeButton?.addEventListener(

            "click",

            ()=>this.close()

        );

        this.prevButton?.addEventListener(

            "click",

            ()=>this.prev()

        );

        this.nextButton?.addEventListener(

            "click",

            ()=>this.next()

        );

        DOM.lightbox.addEventListener("click", event => {

            if (event.target === DOM.lightbox) {

                this.close();

            }

        });

        document.addEventListener(

            "keydown",

            e=>{

                if(

                    !DOM.lightbox.classList.contains(

                        "open"

                    )

                ){

                    return;

                }

                if(e.key==="Escape"){

                    this.close();

                }

                if(e.key==="ArrowLeft"){

                    this.prev();

                }

                if(e.key==="ArrowRight"){

                    this.next();

                }

            }

        );

    }

    open(index){

        this.current=index;

        this.update();

        DOM.lightbox.classList.add("open");

        document.body.style.overflow="hidden";

    }

    close(){

        DOM.lightbox.classList.remove("open");

        document.body.style.overflow="";

    }

    next(){

        this.current++;

        if(

            this.current>=DOM.galleryItems.length

        ){

            this.current=0;

        }

        this.update();

    }

    prev(){

        this.current--;

        if(

            this.current<0

        ){

            this.current=

            DOM.galleryItems.length-1;

        }

        this.update();

    }

    update(){

        const figure=

            DOM.galleryItems[this.current];

        const image=

            figure.querySelector("img");

        const caption=

            figure.querySelector("figcaption h3");

        DOM.lightboxImage.src=image.src;

        DOM.lightboxImage.alt=image.alt;

        if (DOM.lightboxCaption) {

            DOM.lightboxCaption.textContent=

                caption ? caption.textContent : "";

        }

        if (DOM.lightboxCounter) {

            DOM.lightboxCounter.textContent=

                `${this.current+1} / ${DOM.galleryItems.length}`;

        }

    }

}

/* TESTIMONIAL MODULE */

class TestimonialModule extends Module {

    #timer = null;

    current = 0;

    init() {

        this.items = [

            ...document.querySelectorAll(".testimonial")

        ];

        if (!this.items.length) return;

        this.prevButton = document.querySelector("#testimonial-prev");

        this.nextButton = document.querySelector("#testimonial-next");

        this.prevButton?.addEventListener(

            "click",

            () => this.prev()

        );

        this.nextButton?.addEventListener(

            "click",

            () => this.next()

        );

        DOM.testimonials?.addEventListener(

            "mouseenter",

            () => this.stop()

        );

        DOM.testimonials?.addEventListener(

            "mouseleave",

            () => this.start()

        );

        this.start();

    }

    start(){

        this.stop();

        this.#timer = setInterval(

            ()=>this.next(),

            6000

        );

    }

    stop(){

        clearInterval(this.#timer);

    }

    next(){

        this.items[this.current]

            .classList.remove("active");

        this.current++;

        if(this.current>=this.items.length){

            this.current=0;

        }

        this.items[this.current]

            .classList.add("active");

    }

    prev(){

        this.items[this.current]

            .classList.remove("active");

        this.current--;

        if(this.current<0){

            this.current=this.items.length-1;

        }

        this.items[this.current]

            .classList.add("active");

    }

}

/* SMOOTH SCROLL PARA ÂNCORAS */

class SmoothScrollModule extends Module {

    /**
     * Calcula a posição real do elemento no documento,
     * somando os offsetTop de todos os offsetParents.
     * Diferente de getBoundingClientRect()/scrollIntoView(),
     * isso ignora transforms aplicados via CSS/JS (como o
     * translateY do ParallaxModule), evitando cálculos de
     * destino incorretos ao navegar por âncoras.
     */

    getOffsetTop(element) {

        let top = 0;

        while (element) {

            top += element.offsetTop || 0;

            element = element.offsetParent;

        }

        return top;

    }

    init() {

        document

            .querySelectorAll('a[href^="#"]')

            .forEach(link => {

                link.addEventListener(

                    "click",

                    event => {

                        const targetSelector = link.getAttribute("href");

                        const target = document.querySelector(targetSelector);

                        if (!target) return;

                        event.preventDefault();

                        // Compensa a altura do header fixo, para que o
                        // topo da seção não fique escondido atrás dele.

                        const headerOffset =

                            (DOM.header?.offsetHeight || 90) + 20;

                        window.scrollTo({

                            top: this.getOffsetTop(target) - headerOffset,

                            behavior: "smooth"

                        });

                    }

                );

            });

    }

}

/* SCROLL SPY */

class ScrollSpyModule extends Module{

    init(){

        const sections=[

            ...document.querySelectorAll("section[id]")

        ];

        if (!sections.length) return;

        const observer=

        new IntersectionObserver(

            entries=>{

                entries.forEach(entry=>{

                    if(!entry.isIntersecting){

                        return;

                    }

                    document

                    .querySelectorAll(

                        ".nav-link"

                    )

                    .forEach(link=>{

                        link.classList.remove(

                            "active"

                        );

                        if(

                            link.getAttribute("href")

                            ===

                            `#${entry.target.id}`

                        ){

                            link.classList.add(

                                "active"

                            );

                        }

                    });

                });

            },

            {

                root:null,

                rootMargin:"-40% 0px -55% 0px",

                threshold:0

            }

        );

        sections.forEach(section=>{

            observer.observe(section);

        });

    }

}

/* REGISTRO DOS MÓDULOS */

App.register("loading", new LoadingModule());
App.register("navbar", new NavbarModule());
App.register("menu", new MenuModule());
App.register("theme", new ThemeModule());
App.register("heroSlider", new HeroSliderModule());
App.register("reveal", new RevealModule());
App.register("backToTop", new BackToTopModule());
App.register("parallax", new ParallaxModule());
App.register("counter", new CounterModule());
App.register("status", new StatusModule());
App.register("lightbox", new LightboxModule());
App.register("testimonials", new TestimonialModule());
App.register("smoothScroll", new SmoothScrollModule());
App.register("scrollSpy", new ScrollSpyModule());

/* INICIALIZAÇÃO */

document.addEventListener(

    "DOMContentLoaded",

    () => {

        App.init();

    }

);