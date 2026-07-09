const InstagramIcon = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export const InstagramGallery = () => {
  const images = [
    'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop'
  ];

  return (
    <section className="bg-transparent pt-24 pb-0">
      <div className="text-center mb-12">
        <h2 className="font-heading text-4xl tracking-widest text-pure-white mb-4 reveal">
          @AurumJewels
        </h2>
        <a href="#" className="font-body text-xs tracking-widest uppercase text-champagne hover:text-pure-white transition-colors flex items-center justify-center gap-2 reveal">
          <InstagramIcon size={14} strokeWidth={1.5} /> Follow Our Journey
        </a>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 w-full">
        {images.map((img, index) => (
          <a key={index} href="#" className="insta-item">
            <img src={img} alt={`Instagram ${index}`} loading="lazy" />
            <div className="gold-hover">
              <InstagramIcon className="text-pure-white" size={32} strokeWidth={1} />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
