"use client"

import Image from "next/image";
import Link from "next/link";

import { useState, useRef, useEffect } from "react";

import { IoIosArrowDown } from "react-icons/io";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";

import Banner from "@/components/Banner";
import Intro from "@/components/Intro";
import CenterIntro from "@/components/CenterIntro";
import scrollWithOffset from "@/components/scrollWithOffset";
import YTVideoPopUp, { YTVideoPopupHandle } from "@/components/YouTubeVideo";

import "swiper/css";
import "swiper/css/navigation";

import parser from 'html-react-parser';
import nl2br from "nl2br";

import { Banner as BannerProps, IntroProps, FDPPrograms, Testimonials, FAQs } from "@/types/api";

type PageProps = {
  banner: BannerProps
  introduction: IntroProps
  why_choose_introduction: IntroProps
  programs_introduction: IntroProps
  programs: FDPPrograms[]
  testimonial_introduction: IntroProps
  testimonials: Testimonials[]
  faqs_introduction: IntroProps
  faqs: FAQs[]
  enquiry: IntroProps
};

import { useHeader } from "@/context/HeaderContext";
import TestimonialSlider from "../TestimonialSlider";
import SwiperNav from "../SwiperNav";
import FAQsComponent from "../FAQs";

export default function FacultyDevelopmentProgramsComponent({ banner, introduction, why_choose_introduction, programs_introduction, programs, testimonial_introduction, testimonials, faqs_introduction, faqs, enquiry}: PageProps) {
  const basePath = process.env.NEXT_PUBLIC_PATH;

  const { setHeaderProps } = useHeader()

  useEffect(() => {
      setHeaderProps({
        MDPPage: programs.length ? true : false,
        programsRef
      })
  }, [])

  useEffect(() => {
      const wrappers = document.querySelectorAll(".why_choose");
      if (!wrappers.length) return;
  
      wrappers.forEach((wrapper) => {
        const lists = wrapper.querySelectorAll("ul");

        lists.forEach((ul) => {
          ul.classList.add(
            "flex",
            "flex-col",
            "gap-4",
            "text-sm",
            "list-disc",
            "text-[#4E4E4E]",
            "list-outside"
          );
        });
      })
  }, []);

  const videoPopupRef = useRef<YTVideoPopupHandle>(null);

  const faqs_data: { category_title: string; faqs: FAQs[] }[] = [];

  faqs.forEach((faq) => {
    let category = faqs_data.find(
      (item) => item.category_title === faq.faq_category_title
    );

    if (!category) {
      category = {
        category_title: faq.faq_category_title,
        faqs: [],
      };

      faqs_data.push(category);
    }

    category.faqs.push(faq);
  });

  const programsRef = useRef<HTMLDivElement | null>(null);

  const program_durations: string[] = [];
  const program_modes: string[] = [];

  programs.forEach(program => {
    if(program.program_duration && !program_durations.includes(program.program_duration)) {
      program_durations.push(program.program_duration);
    }

    if(program.program_mode && !program_modes.includes(program.program_mode)) {
      program_modes.push(program.program_mode);
    }
  })

  const [filteredPrograms, setFilteredPrograms] = useState(programs);
  const [filterProgram, updateFilterProgram] = useState('');
  const [filterProgramDuration, updateFilterProgramDuration] = useState('');
  const [filterProgramMode, updateFilterProgramMode] = useState('');

  type ProgramFilterProps = {
    program_name?: string;
    program_duration?: string;
    program_mode?: string;
  }

  const program_filters = ({program_name, program_duration, program_mode}: ProgramFilterProps) => {
    let filtered = [...programs];

    if(program_name) {
      filtered = filtered.filter(x => x.program_name === program_name);
      updateFilterProgramDuration('');
      updateFilterProgramMode('');
    }

    if(program_duration) {
      filtered = filtered.filter(x => x.program_duration === program_duration);
      updateFilterProgram('');
    }

    if(program_mode) {
      filtered = filtered.filter(x => x.program_mode === program_mode);
      updateFilterProgram('');
    }

    setFilteredPrograms(filtered);
  }

  return (
    <main className="w-full" style={{backgroundImage: `url(${basePath}images/home/bg-pattern.png)`}}>
      <Banner
      banner_image={banner.banner_image}
      banner_image_mobile={banner.banner_image_mobile}
      banner_caption={banner.banner_caption}
      banner_description={banner.banner_description}
      banner_youtube_video_id={banner.banner_youtube_video_id}
      banner_button_caption={banner.button_caption}
      banner_url={banner.button_link}
      />
      <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
        <Intro
        introTitle={introduction.intro_title}
        introCaption={introduction.intro_caption}
        introDescription={introduction.intro_description} />
        <div className="flex flex-col lg:flex-row gap-5 w-full lg:items-center justify-between">
          <div className="lg:w-[35%] flex flex-col gap-5 why_choose">
            <h2 className="font-georgia text-xl lg:text-3xl">{why_choose_introduction.intro_title}</h2>
            {
              why_choose_introduction.intro_description && parser(why_choose_introduction.intro_description)
            }
          </div>
          <div className="lg:w-[65%] sm:h-90">
            {
              why_choose_introduction.intro_image && (
                <Image src={why_choose_introduction.intro_image} alt={why_choose_introduction.intro_image_alt} width={600} height={350} className="object-cover w-full h-full" />
              )
            }
          </div>
        </div>
      </div>
      {
        programs && programs.length > 0 && (
        <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10" ref={programsRef}>
          <CenterIntro
          introTitle={programs_introduction.intro_title}
          introCaption={programs_introduction.intro_caption}
          introDescription={programs_introduction.intro_description} />
          <div className="flex flex-col md:flex-row justify-center items-center lg:justify-between gap-10 md:gap-5 lg:gap-10">
            <div className="relative w-full">
              <select className="appearance-none outline-none w-full" value={filterProgram} onChange={(e) => { updateFilterProgram(e.target.value); program_filters({program_name: e.target.value})} }>
                <option value="">Search By Topic</option>
                {
                  programs && programs.length > 0 && programs.map((program, key) => (
                    <option value={program.program_name} key={key}>{program.program_name}</option>
                  ))
                }
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                <IoIosArrowDown size={25} />
              </div>
              <span className="w-full absolute left-0 top-8 h-[0.5px] bg-[#800000]"></span>
            </div>
            <div className="relative w-full">
              <select className="appearance-none outline-none w-full" value={filterProgramDuration} onChange={(e) => {updateFilterProgramDuration(e.target.value); program_filters({program_duration: e.target.value})}}>
                <option value="">Duration</option>
                {
                  program_durations && program_durations.length > 0 && program_durations.map((program_duration, key) => (
                    <option value={program_duration} key={key}>{program_duration}</option>
                  ))
                }
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                <IoIosArrowDown size={25} />
              </div>
              <span className="w-full absolute left-0 top-8 h-[0.5px] bg-[#800000]"></span>
            </div>
            <div className="relative w-full">
              <select className="appearance-none outline-none w-full" value={filterProgramMode} onChange={(e) => {updateFilterProgramMode(e.target.value); program_filters({program_mode: e.target.value})}}>
                <option value="">Mode</option>
                {
                  program_modes && program_modes.length > 0 && program_modes.map((program_mode, key) => (
                    <option value={program_mode} key={key}>{program_mode}</option>
                  ))
                }
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                <IoIosArrowDown size={25} />
              </div>
              <span className="w-full absolute left-0 top-8 h-[0.5px] bg-[#800000]"></span>
            </div>
          </div>
          <SwiperNav prev_class="program_slider_prev" next_class="program_slider_next" />
          <Swiper className="w-full" slidesPerView={1} spaceBetween={0} modules={[Navigation, Autoplay]} autoplay={{delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true}} navigation={{prevEl: '.program_slider_prev', nextEl: '.program_slider_next'}} breakpoints={{640: { slidesPerView: 2, spaceBetween: 10 }, 1024: { slidesPerView: 3, spaceBetween: 50 } }} >
            {
              filteredPrograms.map((program, key) => (
                <SwiperSlide key={key} className="group">
                  <div className="bg-white flex flex-col gap-5 justify-center items-center text-center transition-all duration-300 px-5 py-10 border-[0.5px] border-[#800000] group-hover:bg-[#800000]">
                    <h2 className="font-georgia text-xl group-hover:text-white">{program.program_name}</h2>
                    <p className="leading-loose group-hover:text-white">{program.program_description}</p>
                    <ul className="flex gap-5">
                      {
                        program.program_pdf && (
                          <li>
                            <Link href={program.program_pdf} target="_blank" className="bg-[#800000] text-white px-2 py-2 text-sm group-hover:bg-white group-hover:!text-[#800000]">Know More</Link>
                          </li>
                        )
                      }
                      {
                        program.program_application_link && (
                          <li>
                            <Link href={program.program_application_link} target="_blank" className="bg-white text-burgundy px-2 py-2 text-sm group-hover:bg-[#800000] group-hover:!text-white border-[0.5px] border-burgundy group-hover:border-white">Apply Now</Link>
                          </li>
                        )
                      }
                    </ul>
                  </div>
                </SwiperSlide>
              ))
            }
          </Swiper>
        </div>
        )
      }
      {
        testimonials && testimonials.length > 0 && (
        <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
          <Intro
          introTitle={testimonial_introduction.intro_title}
          introCaption={testimonial_introduction.intro_caption}
          introDescription={testimonial_introduction.intro_description} />
          <TestimonialSlider
          testimonials={testimonials}
          onPlay={(videoId) => videoPopupRef.current?.open(videoId)}
          />
        </div>
      )}
      {
        faqs_data && faqs_data.length > 0 && (
        <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
          <Intro
          introTitle={faqs_introduction.intro_title}
          introCaption={faqs_introduction.intro_caption}
          introDescription={faqs_introduction.intro_description} />
          <FAQsComponent faqs_data={faqs_data} />
        </div>
          )
      }
      <div className="w-full bg-[#FFCC33] flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
        <h3 className="font-georgia text-3xl">{enquiry.intro_caption}</h3>
        {
          enquiry.intro_description && (
            <p className="text-[#4E4E4E] text-sm leading-loose">{parser(nl2br(enquiry.intro_description))}</p>
          )
        }
        {
          enquiry.intro_link && (
            <Link href={enquiry.intro_link} className="cursor-pointer bg-[#800000] text-white px-3 py-1 w-fit">Enquire Now</Link>
          )
        }
      </div>
      <YTVideoPopUp ref={videoPopupRef} />
    </main>
  );
}