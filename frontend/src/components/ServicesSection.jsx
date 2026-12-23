import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRightIcon } from './LuxuryIcons';
import weddingImg     from '../assets/wedding.jpg';
import birthdayImg    from '../assets/birthday.jpg';
import cateringImg    from '../assets/catering.jpg';
import djImg          from '../assets/dj.jpg';
import decorationImg  from '../assets/decoration.jpg';
import photographyImg from '../assets/photography.jpg';
import babyshowerImg  from '../assets/babyshower.jpg';
import engagementImg  from '../assets/engadgement.jpg';
import customGiftsImg from '../assets/custom-gifts.jpg';

const services = [
  { img:weddingImg,     emoji:'💍', title:'Wedding Planning & Decoration', desc:'Complete wedding management — stage, floral, lighting, photography, catering, and full on-day coordination.', tags:['Stage Decor','Floral','Lighting','Coordination'], price:'From ₹50,000', bookType:'Wedding' },
  { img:birthdayImg,    emoji:'🎂', title:'Birthday Party Setup',          desc:'Full birthday party setup with balloon decor, cake table, photo booth, DJ, and personalised theming.',          tags:['Balloon Decor','Photo Booth','DJ','Theme'],       price:'From ₹8,000',  bookType:'Birthday Party' },
  { img:cateringImg,    emoji:'🍽️', title:'Premium Catering',              desc:'Multi-cuisine banquet catering with live counters, professional staff, and hygienic in-house preparation.',    tags:['Veg','Non-Veg','Live Counter','Multi-Cuisine'],   price:'From ₹120/plate', bookType:'Catering' },
  { img:djImg,          emoji:'🎧', title:'DJ & Sound System',              desc:'Concert-grade audio, LED walls, laser shows, and professional DJ services for any event size.',               tags:['DJ','PA System','LED Lights','Laser'],             price:'From ₹6,000',  bookType:'DJ Party' },
  { img:decorationImg,  emoji:'🎨', title:'Stage & Floral Decoration',      desc:'Bespoke stage designs, premium fresh flowers, LED backdrops, and thematic setups for every occasion.',        tags:['Stage','Flowers','LED Backdrop','Theme'],          price:'From ₹5,000',  bookType:'Decoration' },
  { img:photographyImg, emoji:'📸', title:'Photography & Videography',      desc:'Candid, traditional, drone, and cinematic photography & videography by our in-house expert team.',            tags:['Candid','Drone','Cinematic','Pre-Wedding'],        price:'From ₹8,000',  bookType:'Photography' },
  { img:babyshowerImg,  emoji:'👶', title:'Baby Shower Planning',           desc:'Beautiful, themed baby shower setups with decoration, catering, games, and photography all-in-one.',          tags:['Decoration','Catering','Games','Theme'],           price:'From ₹6,000',  bookType:'Baby Shower' },
  { img:engagementImg,  emoji:'💍', title:'Engagement Ceremony',            desc:'Elegant engagement setups including stage, flowers, lighting, mehendi, makeup, and photography.',             tags:['Stage','Flowers','Makeup','Photography'],          price:'From ₹15,000', bookType:'Engagement' },
  { img: customGiftsImg, emoji:'🎁', title:'Customized Gifts', desc:'Personalized photo frames, mugs, cushions, teddy bears, and gift hampers for every occasion.', tags:['Photo Frames','Cushions','Hampers','Custom'], price:'From ₹299', bookType:'Gifts' },
];

export default function ServicesSection() {
  const navigate = useNavigate();

  const handleClick = (service) => {
    if (service.bookType === 'Gifts') {
      navigate('/shop');
    } else {
      navigate(`/book-event?type=${encodeURIComponent(service.bookType)}`);
    }
  };

  return (
    <section className="py-20 relative overflow-hidden" style={{ background: '#eaf3ee' }}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, #166a47, transparent)' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <motion.div
            initial={{ opacity:0, x:-30 }}
            whileInView={{ opacity:1, x:0 }}
            viewport={{ once:true, margin:'-60px' }}
            transition={{ duration:0.55, ease:[0.25,0.46,0.45,0.94] }}
          >
            <div className="section-label">
              <span className="w-6 h-px bg-gold" /> What We Offer
            </div>
            <h2 className="section-title-luxury">
              Our Premium<br />
              <span className="text-gold-gradient">Services</span>
            </h2>
            <div className="gold-line" />
          </motion.div>
          <motion.p
            className="text-gray-500 max-w-xs text-sm leading-relaxed"
            initial={{ opacity:0, x:30 }}
            whileInView={{ opacity:1, x:0 }}
            viewport={{ once:true, margin:'-60px' }}
            transition={{ duration:0.55, delay:0.1, ease:[0.25,0.46,0.45,0.94] }}
          >
            Every service delivered in-house by our own expert team — no outsourcing, guaranteed quality.
          </motion.p>
        </div>

        {/* Services grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3" style={{ gap: '1px', background: 'rgba(22,106,71,0.1)' }}>
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              onClick={() => handleClick(s)}
              className="group relative overflow-hidden cursor-pointer transition-all duration-300"
              style={{ background: '#ffffff' }}
              initial={{ opacity:0, y:30 }}
              whileInView={{ opacity:1, y:0 }}
              viewport={{ once:true, margin:'-40px' }}
              transition={{ duration:0.45, delay: Math.min(i * 0.07, 0.5), ease:'easeOut' }}
              whileHover={{ y:-3, transition:{ duration:0.2 } }}
              onMouseEnter={e => e.currentTarget.style.background='#fdfffd'}
              onMouseLeave={e => e.currentTarget.style.background='#ffffff'}
            >

              {/* Image strip at top */}
              <div className="relative h-44 overflow-hidden">
                {s.img ? (
                  <img
                    src={s.img}
                    alt={s.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                    <span className="text-6xl group-hover:scale-110 transition-transform duration-300 select-none">
                      {s.emoji}
                    </span>
                  </div>
                )}
                {/* Dark overlay on image */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/20 to-transparent" />
                {/* Price badge */}
                <div className="absolute top-3 right-3 backdrop-blur-sm border text-[10px] font-bold px-2.5 py-1 tracking-wider"
                  style={{ background: 'rgba(255,255,255,0.9)', borderColor: 'rgba(22,106,71,0.4)', color: '#166a47' }}>
                  {s.price}
                </div>
                {/* Index watermark */}
                <div className="absolute bottom-3 left-4 text-5xl font-extrabold text-white/[0.06] select-none leading-none">
                  {String(i + 1).padStart(2, '0')}
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="font-bold text-sm mb-2 group-hover:text-gold transition-colors duration-300 leading-snug" style={{ color: '#0c241a' }}>
                  {s.title}
                </h3>
                <p className="text-xs leading-relaxed mb-4 line-clamp-2" style={{ color: '#40695a' }}>{s.desc}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {s.tags.map(t => (
                    <span key={t}
                      className="text-[9px] px-2 py-0.5 tracking-widest uppercase transition-colors duration-300"
                      style={{ border: '1px solid rgba(22,106,71,0.2)', color: '#6f9384' }}>
                      {t}
                    </span>
                  ))}
                </div>

                {/* CTA row */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-widest uppercase font-bold transition-colors" style={{ color: '#166a47' }}>
                    {s.bookType === 'Gifts' ? 'Browse Shop' : 'Book Now'}
                  </span>
                  <div className="w-7 h-7 border flex items-center justify-center transition-all duration-300 group-hover:bg-gold group-hover:border-gold"
                    style={{ borderColor: 'rgba(22,106,71,0.3)', color: '#166a47' }}>
                    <ArrowUpRightIcon size={13} className="text-current group-hover:text-white" />
                  </div>
                </div>
              </div>

              {/* Bottom gold line */}
              <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                style={{ background: 'linear-gradient(90deg, #166a47, #2fa07d)' }} />
            </motion.div>
          ))}
        </div>

        <motion.div
          className="text-center mt-12"
          initial={{ opacity:0, y:16 }}
          whileInView={{ opacity:1, y:0 }}
          viewport={{ once:true }}
          transition={{ duration:0.5, delay:0.2 }}
        >
          <button onClick={() => navigate('/services')}
            className="btn-luxury px-10 py-4 text-xs inline-flex items-center gap-2">
            View All Services
            <ArrowUpRightIcon size={13} className="text-current" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
