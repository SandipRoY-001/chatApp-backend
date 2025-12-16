const authChecker = (cookiesId: string, userId: string) => {
  if (
    cookiesId.toString().trim().length <= 0 &&
    userId?.toString()?.trim()?.length <= 0
  ) {
    if (cookiesId !== userId) {
      console.log("auth chaeker cookiesId", cookiesId);
      console.log("auth chaeker userId", cookiesId);

      return { success: false, message: "Authentication failed" };
    }
    return { success: false, message: "Authentication failed" };
  }
};

export default authChecker;
