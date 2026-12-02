"use client"

import Image from "next/image";
import Link from "next/link";

import { useState, useEffect, useRef } from "react";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import { isEmail, isEmpty } from 'validator';

import { IoIosArrowDown } from "react-icons/io";
import { MdArrowOutward } from "react-icons/md";

import { useHeader } from '@/context/HeaderContext'

import Banner from "@/components/Banner";
import Intro from "@/components/Intro";
import CenterIntro from "@/components/CenterIntro";
import scrollWithOffset from "@/components/scrollWithOffset";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import nl2br from 'nl2br';
import parser from 'html-react-parser';

import { AdmissionProgramSlider } from "../AdmissionProgramSlider";
import { AdmissionHelpOptions, AdmissionProcessInformation, AdmissionPrograms, Banner as BannerProps, FAQs, FinancialPartner, IntroProps } from "@/types/api";
import { AdmissionDownloadBrochureFormErrors, AdmissionDownloadBrochure } from "@/types/forms";
import { useSanitizeTable } from "@/hooks/useSanitizeTable";
import SwiperNav from "../SwiperNav";

type PageProps = {
  banner: BannerProps
  introduction: IntroProps
  admission_programs: AdmissionPrograms[]
  admission_help_introduction: IntroProps,
  admission_help_options: AdmissionHelpOptions[]
  admissions_process_introduction: IntroProps
  admission_process: AdmissionProcessInformation[]
  admissions_scholarship_introduction: IntroProps
  admissions_scholarship_table: IntroProps
  admissions_tuition_introduction: IntroProps
  admissions_tuition_table: IntroProps
  admissions_finance_introduction: IntroProps
  financial_assistance_partners: FinancialPartner[]
  admissions_faqs_introduction: IntroProps
  admissions_faqs: FAQs[]
  admissions_brochure_introduction: IntroProps
};

export default function AdmissionComponent({ banner, introduction, admission_programs, admission_help_introduction, admission_help_options, admissions_process_introduction, admission_process, admissions_scholarship_introduction, admissions_scholarship_table, admissions_tuition_introduction, admissions_tuition_table, admissions_finance_introduction, financial_assistance_partners, admissions_faqs_introduction, admissions_faqs, admissions_brochure_introduction }: PageProps) {
    const basePath = process.env.NEXT_PUBLIC_PATH;

    const { setHeaderProps } = useHeader();

    const [ip, setIp] = useState("");
    const [showLoader, updateLoader] = useState(false);
    const [errors, setErrors] = useState<AdmissionDownloadBrochureFormErrors>({});

    const [admissionDownloadBrochureForm, setAdmissionDownloadBrochureForm] = useState<AdmissionDownloadBrochure>({
      brochure_download_email_id: '',
      ip_address: ip,
      referer_url: ''
    });
    
    useEffect(() => {
      async function getIp() {
        const res = await fetch(basePath + "api/ip");
        const data = await res.json();
        setIp(data.ip);
      }

      setHeaderProps({
        admissionPage: true,
        programPage: false,
        alumniPage: false,
        alumniPortal: "",
        placement_latest_brochure: {},
        placementsPage: false,
        eventRegistrationURL: "",
        programApplicationLink: "",
        programEligibilityFees: "",
        programBrochureAvailable: "",
        onDownloadBrochureClick: handleDownloadBrochure
      })

      getIp();
    }, []);

    useEffect(() => {
        setHeaderProps({
          showLoader
        });
    }, [showLoader, setHeaderProps]);

    const brochureDownloadEmailIDRef = useRef<HTMLInputElement | null>(null);

    const handleAdmissionDownloadBrochureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;

      setAdmissionDownloadBrochureForm(prev => ({ ...prev, [name]: value}));
      
      setErrors(prev => ({ ...prev, [name]: undefined}));
    }

    const refMap: Record<string, React.RefObject<HTMLInputElement | null>> = {
      brochure_download_email_id: brochureDownloadEmailIDRef
    };

    const admissionDownloadBrochureSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if(isEmpty(admissionDownloadBrochureForm.brochure_download_email_id)) {
            setErrors({brochure_download_email_id: 'Please enter your email address'});
            brochureDownloadEmailIDRef.current?.focus();
            return;
        } else if(!isEmail(admissionDownloadBrochureForm.brochure_download_email_id)) {
            setErrors({brochure_download_email_id: 'Please enter a valid email address'});
            brochureDownloadEmailIDRef.current?.focus();
            return;
        }

        updateLoader(true);

        await new Promise((resolve) => requestAnimationFrame(resolve));

        try {
          const payload = {
            ...admissionDownloadBrochureForm,
            ip_address: ip,
            referer_url: window.location.href
          };

          const response = await fetch(basePath + "api/admissions/download-brochure", {
            method: "POST",
            body: JSON.stringify(payload),
            headers: {
              "Content-Type": "application/json"
            }
          })

          if (!response.ok) {
            const err = await response.json();

            if(err.error) {
              let error_response = JSON.parse(err.error);

              if(typeof error_response === "object" && error_response !== null && !Array.isArray(error_response)) {
                error_response = Object.values(error_response);

                const { path, msg } = error_response[0][0];

                const error_message = msg;
                const error_path = path;

                if(refMap[error_path]?.current) {
                  
                  refMap[error_path]?.current.focus();
                }
                setErrors({[error_path]: error_message});
              }

              return false;
            }
          }

          const data = await response.json();

          if(data.success) {
            setAdmissionDownloadBrochureForm({
                brochure_download_email_id: '',
                ip_address: '',
                referer_url: window.location.href
            })

            if(!data.result) return false;

            if (data.result.brochure_pdf_link) {window.open(data.result.brochure_pdf_link, '_blank');}
          }
        } catch(error) {
          console.error(error)
        } finally {
          updateLoader(false);
        }
    }

    const admission_categories: string[] = [];
  
    const admission_process_data: Record<string, AdmissionProcessInformation[]> = {};
  
    admission_process.forEach((admission_process_row) => {
      if (!admission_process_data[admission_process_row.information_category_title]) {
        admission_process_data[admission_process_row.information_category_title] = [];
      }

      if(!admission_categories.includes(admission_process_row.information_category_title)) {
        admission_categories.push(admission_process_row.information_category_title);
      }
  
      admission_process_data[admission_process_row.information_category_title].push(admission_process_row);
    })
  
    const [activeAdmissionCategory, updateActiveAdmissionCategory] = useState(admission_categories.length > 0 ? admission_categories[0] : '');
    const [openAdmissionProcess, toggleAdmissionProcessAccordian] = useState(0);
  
    const ApplicationProcess = useRef<HTMLDivElement | null>(null);
  
    const updateActiveAdmissionCategoryFunc = (information_category_title: string): void => {
      updateActiveAdmissionCategory(information_category_title);
      toggleAdmissionProcessAccordian(0);
      scrollWithOffset(ApplicationProcess);
    }

    useSanitizeTable();

    const faq_categories: string[] = [];
  
    const faqs_data: Record<string, FAQs[]> = {};
  
    admissions_faqs.forEach((faq) => {
      if (!faqs_data[faq.faq_category_title]) {
        faqs_data[faq.faq_category_title] = [];
      }

      if(!faq_categories.includes(faq.faq_category_title)) {
        faq_categories.push(faq.faq_category_title);
      }
  
      faqs_data[faq.faq_category_title].push(faq);
    })
  
    const [activeFAQCategory, updateActiveFAQCategory] = useState(faq_categories.length > 0 ? faq_categories[0] : '');
    const [openFAQ, toggleFAQAccordian] = useState(0);
  
    const FAQs = useRef<HTMLDivElement | null>(null);
  
    const updateActiveFAQCategoryFunc = (faq_category_title: string): void => {
      updateActiveFAQCategory(faq_category_title);
      toggleFAQAccordian(0);
      scrollWithOffset(FAQs);
    }

    const BrochureFormRef = useRef<HTMLDivElement | null>(null);
        
    const handleDownloadBrochure = () => {
      scrollWithOffset(BrochureFormRef);
    };

    return (
      <main className="w-full" style={{backgroundImage: `url(${basePath}images/home/bg-pattern.png)`}}>
        <Banner
        banner_image={banner.banner_image}
        banner_image_mobile={banner.banner_image_mobile}
        banner_caption={banner.banner_caption}
        banner_description={banner.banner_description}
        banner_youtube_video_id={banner.banner_youtube_video_id}
        banner_button_caption={banner.button_caption}
        banner_url={banner.button_link} />
        <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
          {
            introduction && (
            <Intro
            introTitle={introduction.intro_title}
            introCaption={introduction.intro_caption}
            introDescription={introduction.intro_description} />
            )
          }
          {
            admission_programs && admission_programs.length > 0 && (
            <div className="w-full">
              <SwiperNav prev_class="program_slider_prev" next_class="program_slider_next" />
              <Swiper className="w-full mt-10" slidesPerView={1} spaceBetween={0} modules={[Navigation, Autoplay]} autoplay={{delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true}} navigation={{prevEl: '.program_slider_prev', nextEl: '.program_slider_next'}} breakpoints={{768: { slidesPerView: 2, spaceBetween: 20 }, 1080: { slidesPerView: 3, spaceBetween: 20 } }} >
                {
                  admission_programs.map((admission_program, key) => {
                    return (
                    <SwiperSlide className="group flex !h-auto" title={admission_program.program_name} key={key}>
                      <AdmissionProgramSlider program={admission_program} />
                    </SwiperSlide>
                  )
                })
                }
              </Swiper>
            </div>
          )
          }
        </div>
        {
          admission_help_introduction && (
          <div className="w-full relative bg-cover bg-center bg-no-repeat text-white px-5 md:px-20" style={{backgroundImage: `url(${admission_help_introduction.intro_image})`}} title={admission_help_introduction.intro_image_alt}>
              <div className="absolute inset-0 top-0 left-0 bg-black/50"></div>
              <div className="flex flex-col gap-15 lg:gap-25 py-20 relative w-full h-full">
                <h3 className="text-2xl lg:text-4xl font-georgia">{parser(nl2br(admission_help_introduction.intro_caption))}</h3>
                {
                  admission_help_options && admission_help_options.length > 0 && (
                  <div className="flex flex-col gap-5 mt-auto lg:items-end">
                    <div className="flex flex-col gap-10 lg:w-1/2">
                      {
                        admission_help_options.map((admission_help_option, key) => (
                        <div className="flex flex-col gap-5 w-fit" key={key}>
                          <h2 className="font-georgia text-xl lg:text-2xl">{admission_help_option.help_option_caption}</h2>
                          {
                            admission_help_option.help_option_description && (
                            <p className="leading-snug text-sm md:text-lg">{parser(nl2br(admission_help_option.help_option_description))}</p>
                            )
                          }
                          <ul className="flex justify-center gap-5">
                            {
                              admission_help_option.help_option_button_one_url && admission_help_option.help_option_button_one_caption && (
                              <li>
                                <Link href={admission_help_option.help_option_button_one_url} className="bg-white text-burgundy px-5 py-2 text-sm md:text-lg">{admission_help_option.help_option_button_one_caption}</Link>
                              </li>
                            )
                            }
                            {
                              admission_help_option.help_option_button_two_url && admission_help_option.help_option_button_two_caption && (
                            <li>
                              <Link href={admission_help_option.help_option_button_two_url} className="border border-white text-white px-5 py-2 text-sm md:text-lg">{admission_help_option.help_option_button_two_caption}</Link>
                            </li>
                            )
                            }
                          </ul>
                        </div>
                      ))
                      }
                    </div>
                  </div>
                )
                }
              </div>
          </div>
        )
        }
        {
          admission_categories && admission_categories.length > 0 && (
          <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-5 md:py-10">
            {
              admissions_process_introduction && (
              <Intro
              introTitle={admissions_process_introduction.intro_title}
              introCaption={admissions_process_introduction.intro_caption}
              introDescription={admissions_process_introduction.intro_description} />
            )
            }
            <div className="flex flex-col md:flex-row md:gap-5 lg:gap-10">
                <ul className="md:w-[30%] lg:w-[20%] flex md:flex-col gap-3 lg:gap-5 text-burgundy justify-center items-center md:justify-start md:items-start">
                  {
                    admission_categories.map((admission_category, key) => (
                      <li className={`group cursor-pointer transition-all duration-300 ${activeAdmissionCategory === admission_category ? 'text-xl' : 'text-lg'}`} key={key} onClick={() => updateActiveAdmissionCategoryFunc(admission_category)}>
                        <span className="relative">
                          {admission_category}
                          <span className={`absolute w-full h-[0.1rem] -bottom-1 left-0 bg-[#800000] transform origin-center transition-transform duration-300 scale-x-0 group-hover:scale-x-100 ${activeAdmissionCategory === admission_category ? 'scale-x-100' : ''}`}></span>
                        </span>
                      </li>
                    ))
                  }
                </ul>
                <div className="md:w-[70%] lg:w-[80%] lg:border-l-[0.5px] border-[#800000]" ref={ApplicationProcess}>
                  {
                      admission_categories.map((admission_category, key) => (
                      <div className={`w-full ${activeAdmissionCategory === admission_category ? '' : 'hidden'}`} key={key}>
                        {
                          admission_process_data[admission_category].map((admission_process, admission_process_key) => (
                            <div className={`w-full py-5 ${admission_process_data[admission_category].length !== (admission_process_key + 1) ? 'border-b' : '' } border-[#800000] `} key={admission_process_key}>
                              <div className="flex flex-col gap-3 lg:px-10">
                                <div className="flex flex-row justify-between gap-5 w-full cursor-pointer" onClick={() => toggleAdmissionProcessAccordian(admission_process_key)}>
                                  <div className="flex gap-5 justify-center items-center">
                                    <h2 className="font-georgia text-xl">{admission_process.information_caption}</h2>
                                  </div>
                                  <IoIosArrowDown size={20} className={`transition-all duration-300 ${openAdmissionProcess === admission_process_key ? "rotate-180" : ''}`} />
                                </div>
                                <div className={`overflow-hidden transition-all duration-300 flex flex-col gap-5 ${openAdmissionProcess === admission_process_key ? "max-h-[fit-content] scale-y-100" : "max-h-0 scale-y-0"}`}>
                                  <div className="text-[#4E4E4E] university_description">
                                    {parser(admission_process.information_description)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        }
                      </div>
                    ))
                  }
                </div>
              </div>
          </div>
            )
        }
        {
          admissions_scholarship_table && (
          <div className="w-full flex flex-col gap-10 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-5 md:py-10">
            {
              admissions_scholarship_introduction && (
                <Intro
                introTitle={admissions_scholarship_introduction.intro_title}
                introCaption={admissions_scholarship_introduction.intro_caption}
                introDescription={admissions_scholarship_introduction.intro_description} />
              )
            }
              <h2 className="font-georgia text-3xl">{admissions_scholarship_table.intro_caption}</h2>
              <div className="responsive-table">
                {parser(admissions_scholarship_table.intro_description)}
              </div>
              <div className="w-full text-center">
                <Link href={`${basePath}scholarships`} className="w-fit text-white bg-[#800000] px-3 py-2">View Scholarship Page</Link>
              </div>
          </div>
        )
        }
        {
          admissions_tuition_table && (
          <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
              {
                admissions_tuition_introduction && (
                <Intro
                introTitle={admissions_tuition_introduction.intro_title}
                introCaption={admissions_tuition_introduction.intro_caption}
                introDescription={admissions_tuition_introduction.intro_description} />
                )
              }
              <h2 className="font-georgia text-3xl">{admissions_tuition_table.intro_caption}</h2>
              <div className="responsive-table">
                {parser(admissions_tuition_table.intro_description)}
              </div>
          </div>
          )
        }
        {
          financial_assistance_partners && financial_assistance_partners.length > 0 && (
            <div className="w-full px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-5 flex flex-col gap-5">
              {
                admissions_finance_introduction && (
                <CenterIntro
                introTitle={admissions_finance_introduction.intro_title}
                introCaption={admissions_finance_introduction.intro_caption}
                introDescription={admissions_finance_introduction.intro_description} />
              )
              }
              <SwiperNav prev_class="financial_assistance_partner_slider_prev" next_class="financial_assistance_partner_slider_next" />
              
              <Swiper className="w-full" slidesPerView={1} spaceBetween={5} modules={[Navigation, Autoplay]} autoplay={{delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true}} navigation={{prevEl: '.financial_assistance_partner_slider_prev', nextEl: '.financial_assistance_partner_slider_next'}} breakpoints={{640: { slidesPerView: 2, spaceBetween: 20 }, 768: { slidesPerView: 3, spaceBetween: 20 }, 1080: { slidesPerView: 4, spaceBetween: 35 } }} >
                {
                  financial_assistance_partners.map((financial_assistance_partner, key) => (
                    <SwiperSlide title={financial_assistance_partner.partner_name} key={key}>
                      <div className="flex flex-col text-center gap-5">
                        <div className="border-[0.5px] border-[#800000] flex justify-center items-center h-40">
                          {
                            financial_assistance_partner.partner_logo && (
                              <Image src={financial_assistance_partner.partner_logo} alt={financial_assistance_partner.partner_logo_alt} width={200} height={200} className="w-50" />
                            )
                          }
                        </div>
                        <h2 className="text-xl font-georgia">{financial_assistance_partner.partner_name}</h2>
                        {
                          financial_assistance_partner.partner_pdf && (
                            <Link href={financial_assistance_partner.partner_pdf} target="_blank" className="flex gap-1 justify-center items-center">Know More <MdArrowOutward size={15} /></Link>
                          )
                        }
                      </div>
                    </SwiperSlide>
                  ))
                }
              </Swiper>
              <div className="w-full justify-center items-center text-center">
                <Link href={`${basePath}financial-assistance`} className="w-fit px-3 py-2 text-white bg-[#800000]">View More</Link>
              </div>
            </div>
            )
        }
        {
          faq_categories && faq_categories.length > 0 && (
          <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-5 sm:py-10">
            {
              admissions_faqs_introduction && (
              <Intro
              introTitle={admissions_faqs_introduction.intro_title}
              introCaption={admissions_faqs_introduction.intro_caption}
              introDescription={admissions_faqs_introduction.intro_description} />
              )
            }
            <div className="flex flex-col lg:flex-row md:gap-5 xl:gap-10">
                <ul className="lg:w-[25%] flex flex-col gap-3 lg:gap-5 text-burgundy justify-center items-center text-center sm:text-left lg:justify-start lg:items-start">
                  {
                    faq_categories.map((faq_category, key) => (
                      <li className={`group cursor-pointer transition-all duration-300 ${activeFAQCategory === faq_category ? 'text-xl' : 'text-lg'}`} key={key} onClick={() => updateActiveFAQCategoryFunc(faq_category)}>
                        <span className={`relative underline-offset-4 decoration-[1px] transition-all duration-300 ${activeFAQCategory === (faq_category) ? 'underline sm:no-underline' : 'no-underline'}`}>
                          {faq_category}
                          <span className={`hidden sm:inline sm:absolute w-full h-[0.1rem] -bottom-1 left-0 bg-[#800000] transform origin-center transition-transform duration-300 scale-x-0 group-hover:scale-x-100 ${activeFAQCategory === (faq_category) ? 'scale-x-100' : ''}`}></span>
                        </span>
                      </li>
                    ))
                  }
                </ul>
                <div className="lg:w-[75%] lg:border-l-[0.5px] border-[#800000]" ref={FAQs}>
                  {
                      faq_categories.map((faq_category, key) => (
                      <div className={`w-full ${activeFAQCategory === faq_category ? '' : 'hidden'}`} key={key}>
                        {
                          faqs_data[faq_category].map((faqs, faq_key) => (
                            <div className={`w-full py-5 ${faqs_data[faq_category].length !== (faq_key + 1) ? 'border-b' : '' } border-[#800000] `} key={faq_key}>
                              <div className="flex flex-col gap-3 lg:px-10">
                                <div className="flex flex-row justify-between gap-5 w-full cursor-pointer" onClick={() => toggleFAQAccordian(faq_key)}>
                                  <div className="flex gap-5 justify-center items-center">
                                    <h2 className="font-georgia text-xl">{faqs.faq_question}</h2>
                                  </div>
                                  <IoIosArrowDown size={20} className={`transition-all duration-300 ${openFAQ === faq_key ? "rotate-180" : ''}`} />
                                </div>
                                <div className={`overflow-hidden transition-all duration-300 flex flex-col gap-5 ${openFAQ === faq_key ? "max-h-[fit-content] scale-y-100" : "max-h-0 scale-y-0"}`}>
                                  <div className="text-[#4E4E4E] university_description">
                                    <p className="text-sm">{faqs.faq_answer}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        }
      
                      </div>
                    ))
                  }
                </div>
              </div>
          </div>
            )
        }
        {
          admissions_brochure_introduction && (
          <div className="w-full relative bg-cover bg-center bg-no-repeat text-white h-[75vh] flex justify-center items-center text-center" title={admissions_brochure_introduction.intro_image_alt} style={{backgroundImage: `url(${admissions_brochure_introduction.intro_image})`}} ref={BrochureFormRef}>
              <div className="absolute inset-0 top-0 left-0 bg-black/50"></div>
              <form className="flex flex-col gap-5 py-20 relative px-5 w-full lg:w-xl justify-center items-center text-center" autoComplete="off" onSubmit={admissionDownloadBrochureSubmit}>
                <h3 className="text-2xl lg:text-4xl font-georgia">{admissions_brochure_introduction.intro_title}</h3>
                <p className="text-sm leading-loose">{parser(nl2br(admissions_brochure_introduction.intro_description))}</p>
                <input type="email" name="brochure_download_email_id" placeholder="Enter Your Email Address" className="w-xs lg:w-lg border-b py-2 border-white outline-none" onChange={handleAdmissionDownloadBrochureChange} value={admissionDownloadBrochureForm.brochure_download_email_id} ref={brochureDownloadEmailIDRef} />
                <div className="text-white h-2">
                  <span className={`text-xs transition-all duration-200 ${errors.brochure_download_email_id ? "opacity-100" : "opacity-0"}`}>{errors.brochure_download_email_id}</span>
                </div>
                <button type="submit" className="bg-[#800000] px-2 py-2 cursor-pointer">Submit & Download</button>
              </form>
          </div>
          )
        }
      </main>
    );
}