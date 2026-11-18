// components/blocks/LoveStory.tsx
import React from "react";

export type LoveStoryProps = {
  title: string;
  storyText: string;
  storyDate?: string;
  image?: string;
};

export const LoveStory = ({
  title = "我們的故事",
  storyText = "從相識到相知，我們一起走過了許多美好的時光。",
  storyDate = "2024.05.20",
  image = "https://images.unsplash.com/photo-1522673607200-164d1b6ce486",
}: LoveStoryProps) => {
  return (
    <section className="py-16 px-4 bg-stone-50 text-stone-800">
      <div className="max-w-2xl mx-auto text-center">
        {/* 日期標籤 */}
        {storyDate && (
          <span className="text-xs tracking-widest uppercase text-amber-700 bg-amber-100/60 px-3 py-1 rounded-full">
            {storyDate}
          </span>
        )}

        {/* 標題 */}
        <h2 className="text-3xl font-serif font-bold mt-4 mb-6">{title}</h2>

        {/* 照片 */}
        {image && (
          <div className="mb-6 overflow-hidden rounded-2xl shadow-md aspect-[16/9]">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* 故事內文 */}
        <p className="text-stone-600 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
          {storyText}
        </p>
      </div>
    </section>
  );
};