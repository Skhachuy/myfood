import React from 'react';
import { Box } from 'zmp-ui';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

interface Banner {
  id: number;
  imageUrl: string;
  title: string;
  link?: string;
}

interface BannerSliderProps {
  banners: Banner[];
  onBannerClick?: (banner: Banner) => void;
}

const BannerSlider: React.FC<BannerSliderProps> = ({ banners, onBannerClick }) => {
  return (
    <Box className="mb-4">
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={10}
        slidesPerView={1}
        autoplay={{ delay: 3000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        className="rounded-lg overflow-hidden"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <Box
              className="relative h-40 bg-gray-100 cursor-pointer"
              onClick={() => onBannerClick?.(banner)}
            >
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
            </Box>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};

export default BannerSlider;