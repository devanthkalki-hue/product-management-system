package com.example.productmgmt;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ProductApiTests {

    @Autowired
    private MockMvc mvc;

    private static final String VALID =
            "{\"productName\":\"Test Item\",\"category\":\"Misc\",\"price\":99.50,\"quantity\":4}";

    @Test
    void createReturns201AndFlagsLowStock() throws Exception {
        mvc.perform(post("/api/v1/products").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.productId").exists())
                .andExpect(jsonPath("$.lowStock").value(true));
    }

    @Test
    void invalidPriceReturns400() throws Exception {
        String bad = "{\"productName\":\"X\",\"category\":\"Y\",\"price\":0,\"quantity\":1}";
        mvc.perform(post("/api/v1/products").contentType(MediaType.APPLICATION_JSON).content(bad))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.price").exists());
    }

    @Test
    void unknownIdReturns404() throws Exception {
        mvc.perform(get("/api/v1/products/999999")).andExpect(status().isNotFound());
    }

    @Test
    void deleteReturns204() throws Exception {
        String body = mvc.perform(post("/api/v1/products").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andReturn().getResponse().getContentAsString();
        String id = body.replaceAll(".*\"productId\":(\\d+).*", "$1");
        mvc.perform(delete("/api/v1/products/" + id)).andExpect(status().isNoContent());
    }

    @Test
    void topStockReportWorks() throws Exception {
        mvc.perform(get("/api/v1/products/reports/top-stock").param("limit", "3"))
                .andExpect(status().isOk());
    }
}
