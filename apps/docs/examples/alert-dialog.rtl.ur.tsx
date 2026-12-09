import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Box,
  Button,
} from "@kushagradhawan/kookie-ui-react";

// The alert follows the direction around its trigger. In a right-to-left region, the keep
// button sits on the right and the text aligns to the right edge. No prop is needed.
export default function Example() {
  return (
    <Box dir="rtl" lang="ur">
      <AlertDialog>
        <AlertDialogTrigger render={<Button emphasis="medium">رکن ہٹائیں…</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>کیا آپ شروتی بھاٹیہ کو ہٹانا چاہتے ہیں؟</AlertDialogTitle>
          <AlertDialogDescription>
            وہ اس ورک اسپیس کے ہر پروجیکٹ تک رسائی کھو دیں گی۔
          </AlertDialogDescription>
          <AlertDialogCancel>رہنے دیں</AlertDialogCancel>
          <AlertDialogAction tone="destructive">ہٹائیں</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </Box>
  );
}
