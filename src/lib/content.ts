import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// key, admin label, default text
export const contentFields: [string, string, string][] = [
  ["home_badge", "Home: welcome label", "Welcome to DLCF FUW"],
  ["home_headline", "Home: headline", "Growing Together in"],
  ["home_highlight", "Home: highlighted words", "Faith & Love"],
  ["home_intro", "Home: introduction", "Join our community of believers as we worship, learn, and serve together. Experience the transforming power of God's grace."],
  ["home_about", "Home: Our Church", "Deeper Life Campus Fellowship, Federal University Wukari is a vibrant community of believers dedicated to worship, fellowship, and spreading God's love. Founded on the principles of faith, hope, and charity, we welcome everyone to be part of our family."],
  ["stat_members", "Home: Members count", "500+"],
  ["stat_sermons", "Home: Sermons count", "200+"],
  ["stat_books", "Home: Books count", "50+"],
  ["stat_ministries", "Home: Ministries count", "15+"],
  ["about_story_1", "About: story, first paragraph", "DLCF FUW was founded with a vision to create a welcoming space where people from all walks of life can encounter God's transforming love. What started as a small prayer meeting has grown into a vibrant community of hundreds of believers."],
  ["about_story_2", "About: story, second paragraph", "Through decades of faithful ministry, we have remained committed to Biblical teaching, heartfelt worship, and genuine community. Our doors are open to everyone seeking to grow in their relationship with God."],
  ["address", "Address", "DLCF auditorium opp. student drive, FUW"],
  ["phone", "Phone", "0913 022 9420"],
  ["email", "Email", "fuwdlcf@gmail.com"],
  ["time_sunday", "Sunday Worship time", "8:00 AM"],
  ["time_monday", "Monday Bible Study time", "5:50 PM"],
  ["time_koinonia", "Koinonia time (every Sunday)", "5:00 PM"],
  ["time_wednesday", "Wednesday Prayer Meeting time", "6:00 PM"],
  ["time_thursday", "Thursday Revival Service time", "5:50 PM"],
  ["facebook", "Facebook link", "https://www.facebook.com/share/1A3c7D8iVS/"],
  ["youtube", "YouTube link", "https://youtube.com/@dlcffuwukari?si=UiEi6LUvfdjcOFcs"],
  ["instagram", "Instagram link", "https://www.instagram.com/dlcf_fuw?bqrl=OTQ3NHV1NG93eHJp"]
];

export const fetchContent = async (): Promise<Record<string, string>> => {
  const { data } = await (supabase as any).from("site_content").select("key, value");
  return Object.fromEntries((data ?? []).map((row: any) => [row.key, row.value]));
};

export const useContent = () => {
  const { data } = useQuery({ queryKey: ["content"], queryFn: fetchContent });
  return (key: string) => data?.[key] ?? contentFields.find((f) => f[0] === key)?.[2] ?? "";
};
