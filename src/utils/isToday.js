// true when the timestamp falls on today's calendar date (used to decide if the customer is still on this visit)
export default function isToday(t) {
  const d = new Date(t), n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
}
