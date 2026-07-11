import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const animatedElements = new WeakSet();

function animateElement(el: Element) {
  if (animatedElements.has(el)) return;
  animatedElements.add(el);

  if (el.classList.contains('reveal')) {
    gsap.fromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
      }
    );
  } else if (el.classList.contains('reveal-left')) {
    gsap.fromTo(el,
      { x: -40, opacity: 0 },
      {
        x: 0, opacity: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
      }
    );
  } else if (el.classList.contains('reveal-right')) {
    gsap.fromTo(el,
      { x: 40, opacity: 0 },
      {
        x: 0, opacity: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
      }
    );
  } else if (el.classList.contains('reveal-scale')) {
    gsap.fromTo(el,
      { scale: 0.92, opacity: 0 },
      {
        scale: 1, opacity: 1, duration: 1.2, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
      }
    );
  }
}

export const initScrollAnimations = () => {
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(animateElement);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of Array.from(mutation.addedNodes)) {
        if (node instanceof HTMLElement) {
          if (node.matches('.reveal, .reveal-left, .reveal-right, .reveal-scale')) {
            animateElement(node);
          }
          node.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(animateElement);
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  return () => observer.disconnect();
};
