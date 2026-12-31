import { Redirect } from 'expo-router';

/** 없는 주소로 들어오면(옛 링크·오타) 홈으로 */
export default function NotFound() {
  return <Redirect href="/" />;
}
