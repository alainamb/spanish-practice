document.querySelectorAll('.slideshow').forEach((slideshow) => {
    const slides = Array.from(slideshow.querySelectorAll('.slide'));
    const prevBtn = slideshow.querySelector('.prev');
    const nextBtn = slideshow.querySelector('.next');
    const dotsWrap = slideshow.querySelector('.slide-dots');
    let index = Math.max(0, slides.findIndex((s) => s.classList.contains('active')));

    const dots = slides.map((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slide-dot';
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => showSlide(i));
        dotsWrap.appendChild(dot);
        return dot;
    });

    function showSlide(nextIndex) {
        index = (nextIndex + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
        dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    }

    prevBtn?.addEventListener('click', () => showSlide(index - 1));
    nextBtn?.addEventListener('click', () => showSlide(index + 1));
    showSlide(index);
});