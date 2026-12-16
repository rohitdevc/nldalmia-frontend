"use client"

import Link from "next/link";

import dayjs from 'dayjs';
import utc from "dayjs/plugin/utc";
import advancedFormat from 'dayjs/plugin/advancedFormat'
dayjs.extend(utc);
dayjs.extend(advancedFormat);
import { useState, useEffect, useRef } from "react";
import { useHeader } from '@/context/HeaderContext'
import Banner from "@/components/Banner";
import Intro from "@/components/Intro";
import { Banner as BannerProps, Blog, BlogCategories, BlogListing, IntroProps } from "@/types/api";
import FeaturedBlogCard from "../FeaturedBlogCard";
import DualBlog from "../DualBlog";
import SingleBlog from "../SingleBlog";
import scrollWithOffset from "../scrollWithOffset";

type PageProps = {
  banner: BannerProps
  blog_category_url_slug?: string
  introduction: IntroProps
  blog_categories: BlogCategories[]
  blog_featured: BlogListing[]
  blogs: BlogListing[]
};

export default function BlogComponent({banner, blog_category_url_slug, introduction, blog_categories, blog_featured, blogs}: PageProps) {
  const basePath = process.env.NEXT_PUBLIC_PATH;

  const { setHeaderProps } = useHeader()
  
  useEffect(() => {
      setHeaderProps({})
  }, [])

  const blogs_data: Record<string, [BlogListing, BlogListing[]][]> = {
    All: [],
  };

  blogs.forEach((blog) => {
    // Find the matching category using its name
    const category = blog_categories.find(
      (cat) => cat.blog_category_title === blog.blog_category_name
    );

    const categories = [
      category?.blog_category_url_slug,
      'All',
    ].filter((value): value is string => !!value);

    categories.forEach((categorySlug) => {
      const groups = blogs_data[categorySlug] ||= [];

      const lastGroup = groups[groups.length - 1];

      if (!lastGroup || lastGroup[1].length === 3) {
        groups.push([blog, []]);
      } else {
        lastGroup[1].push(blog);
      }
    });
  });

  const activeBlogCategorySlug = blog_category_url_slug || 'All';

  const blogListing = useRef<HTMLDivElement>(null);

  const [activeBlogCategory, updateActiveBlogCategory] = useState<string>(
    activeBlogCategorySlug
  );

  const blogs_listing: [BlogListing, BlogListing[]][] =
    blogs_data[activeBlogCategory] || [];

  const updateActiveBlogs = (categorySlug: string) => {
    updateActiveBlogCategory(categorySlug);
    scrollWithOffset(blogListing);
  };

  const [visibleRows, setVisibleRows] = useState(2);
  
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleRows(2);
  }, [activeBlogCategory]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleRows((prev) =>
            Math.min(prev + 2, blogs_listing.length)
          );
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0,
      }
    );

    const target = loadMoreRef.current;

    if (target && visibleRows < blogs_listing.length) {
      observer.observe(target);
    }

    return () => observer.disconnect();
  }, [visibleRows, blogs_listing.length]);

  const visibleBlogs = blogs_listing.slice(0, visibleRows);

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
      <div className="w-full px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
        {
          blog_categories && blog_categories.length > 0 && !blog_category_url_slug && (
          <ul className="flex flex-col flex-wrap sm:flex-row gap-5 lg:gap-10 justify-center items-center py-5">
            <li className="group">
                <span className="relative cursor-pointer" onClick={() => updateActiveBlogs('All')}>
                    <span>All</span>
                    <span className={`absolute w-full -bottom-1 left-0 h-[0.5px] bg-[#800000] origin-center scale-x-0 group-hover:scale-x-100 ${activeBlogCategory === 'All' ? 'scale-x-100' : ''}`}></span>
                </span>
            </li>
            {
              blog_categories.map((blog_category, key) => (
                <li className="group" key={key}>
                    <span className="relative cursor-pointer" onClick={() => updateActiveBlogs(blog_category.blog_category_url_slug)}>
                        <span>{blog_category.blog_category_title}</span>
                        <span className={`absolute w-full -bottom-1 left-0 h-[0.5px] bg-[#800000] origin-center scale-x-0 group-hover:scale-x-100 ${activeBlogCategory === blog_category.blog_category_url_slug ? 'scale-x-100' : ''}`}></span>
                    </span>
                </li>
              ))
            }
          </ul>
          )
        }
      </div>
      {
        blog_featured && blog_featured.length > 0 && (
        <div className="w-full flex flex-col gap-5 px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
          {
            introduction && (
            <Intro
            introTitle={introduction.intro_title}
            introCaption={introduction.intro_caption}
            introDescription={introduction.intro_description} />
            )
          }
          <div className="flex gap-5 flex-col lg:flex-row">
            {
              blog_featured.length > 0 && (
                <FeaturedBlogCard blog_featured={blog_featured[0]} blog_width="55" />
              )
            }
            {
              blog_featured.length > 1 && (
              <FeaturedBlogCard blog_featured={blog_featured[1]} blog_width="45" />
              )
            }
          </div>
        </div>
      )
      }
      {
        blog_featured.length > 0 && (
        <div className="w-full px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30 py-10">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-25 lg:justify-between border-t transition-all duration-300 hover:border-b border-[#D3D3D3] py-10">
            <h3 className="font-georgia text-xl w-50">Featured Blog</h3>
            <Link href={basePath + blog_featured[0].blog_url_slug} className="font-georgia text-4xl">{blog_featured[0].blog_title}</Link>
          </div>
        </div>
        )
      }
      <div className="w-full px-5 sm:px-10 md:px-15 xl:px-20 2xl:px-30" ref={blogListing}>
        <div className={`w-full py-10 flex flex-col gap-10`}>
          {
            visibleBlogs.length > 0 && visibleBlogs.map((blog_data, key) => (
            <div className="w-full flex gap-5 flex-col lg:flex-row" key={key}>
              {
                blog_data[0] && (
                <div className={`w-full lg:w-1/2 order-${(key % 2) ? '2': '1'}`}>
                  <SingleBlog blog={blog_data[0]} />
                </div>
                )
              }
              {
                blog_data[1] && blog_data[1].length > 0 && (
                <div className={`w-full lg:w-1/2 flex gap-10 flex-col order-${(key % 2) ? '1': '2'}`}>
                  {
                    blog_data[1].map((blog, i) => (
                      <DualBlog blog={blog} key={i} />
                    ))
                  }
                </div>
                )
              }
            </div>
          ))}
          {visibleRows < blogs_listing.length && (
            <div ref={loadMoreRef} className="w-full h-10" />
          )}
        </div>
      </div>
    </main>
  );
}