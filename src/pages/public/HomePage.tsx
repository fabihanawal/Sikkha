import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import {
  getHomeSections,
  getSliders,
  getNotices,
  getServiceGroups,
  getEmergencyNumbers,
  getPromos,
  getGallery,
  getNews
} from '../../lib/data-service';
import {
  HomeSection,
  Slider,
  Notice,
  ServiceGroup,
  EmergencyNumber,
  PromoItem,
  GalleryItem,
  NewsItem
} from '../../types';

import { HeroSection } from '../../components/public/sections/HeroSection';
import { NoticeBoardSection } from '../../components/public/sections/NoticeBoardSection';
import { ServicesSection } from '../../components/public/sections/ServicesSection';
import { PromoSection } from '../../components/public/sections/PromoSection';
import { EmergencySection } from '../../components/public/sections/EmergencySection';
import { GallerySection } from '../../components/public/sections/GallerySection';
import { NewsSection } from '../../components/public/sections/NewsSection';
import { ContactSection } from '../../components/public/sections/ContactSection';

export const HomePage: React.FC = () => {
  const { institution } = useInstitution();

  const [sections, setSections] = useState<HomeSection[]>([]);
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [services, setServices] = useState<ServiceGroup[]>([]);
  const [emergency, setEmergency] = useState<EmergencyNumber[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!institution?.id) return;

    let isMounted = true;
    setLoading(true);

    Promise.all([
      getHomeSections(institution.id),
      getSliders(institution.id, true),
      getNotices(institution.id, 'all', true),
      getServiceGroups(institution.id),
      getEmergencyNumbers(institution.id),
      getPromos(institution.id),
      getGallery(institution.id),
      getNews(institution.id, true)
    ]).then(([sec, sld, not, srv, em, prm, gal, nws]) => {
      if (isMounted) {
        setSections(sec.filter(s => s.visible).sort((a, b) => a.order - b.order));
        setSliders(sld);
        setNotices(not);
        setServices(srv);
        setEmergency(em);
        setPromos(prm);
        setGallery(gal);
        setNews(nws);
        setLoading(false);
      }
    }).catch(err => {
      console.error('Failed to load home page content:', err);
      if (isMounted) setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [institution?.id]);

  if (!institution) return null;

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <div className="w-8 h-8 border-3 border-[#0a5c9e] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Render home sections strictly in their configured order
  return (
    <div className="space-y-8">
      {sections.map((section) => {
        switch (section.section_key) {
          case 'hero':
            return <HeroSection key={section.id} sliders={sliders} />;

          case 'notice_board':
            return (
              <NoticeBoardSection
                key={section.id}
                notices={notices}
                institution={institution}
              />
            );

          case 'services':
            if (!institution.modules?.services) return null;
            return (
              <ServicesSection
                key={section.id}
                groups={services}
                institution={institution}
              />
            );

          case 'promo':
            if (!institution.modules?.promo) return null;
            return (
              <PromoSection
                key={section.id}
                promos={promos}
                institution={institution}
              />
            );

          case 'emergency':
            return <EmergencySection key={section.id} numbers={emergency} />;

          case 'gallery':
            if (!institution.modules?.gallery) return null;
            return (
              <GallerySection
                key={section.id}
                items={gallery}
                institution={institution}
              />
            );

          case 'news':
            return (
              <NewsSection
                key={section.id}
                news={news}
                institution={institution}
              />
            );

          case 'contact':
            return <ContactSection key={section.id} institution={institution} />;

          default:
            return null;
        }
      })}
    </div>
  );
};
